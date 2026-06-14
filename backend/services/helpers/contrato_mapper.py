from sqlalchemy import tuple_
from datetime import date, timedelta
from dateutil.relativedelta import relativedelta
from models.contrato import Contrato, AjusteContrato, PagoMensual


def contrato_to_dict(c: Contrato, db=None) -> dict:
    hoy = date.today()
    fecha_fin = c.fecha_inicio + relativedelta(months=c.duracion_meses)
    dias_vencimiento = (fecha_fin - hoy).days

    # Calcular próximo ajuste (como mes/año, no fecha exacta)
    hoy_mes = date(hoy.year, hoy.month, 1)
    proximo_ajuste_mes = None
    proximo_ajuste_anio = None
    dias_ajuste = None

    fecha = c.fecha_inicio + relativedelta(months=c.frecuencia_ajuste_meses)
    fecha_fin = c.fecha_inicio + relativedelta(months=c.duracion_meses)

    while fecha < fecha_fin:
        fecha_mes = date(fecha.year, fecha.month, 1)
        if fecha_mes >= hoy_mes:  # ← >= en vez de > para incluir mes actual
            proximo_ajuste_mes = fecha.month
            proximo_ajuste_anio = fecha.year
            fecha_limite = date(fecha.year, fecha.month, 10)
            dias_ajuste = (fecha_limite - hoy).days
            break
        fecha += relativedelta(months=c.frecuencia_ajuste_meses)

    # Datos de pagos para columnas de resumen
    al_dia = True
    pagos_trimestre = {}

    if db:
        hoy_local = date.today()
        dia_hoy = hoy_local.day

        meses = []
        for delta in [-1, 0, 1]:
            if delta == -1:
                d = hoy_local.replace(day=1) - timedelta(days=1)
            elif delta == 0:
                d = hoy_local
            else:
                d = (hoy_local.replace(day=28) + timedelta(days=4)).replace(day=1)
            meses.append((d.year, d.month))

        pagos_db = db.query(PagoMensual).filter(
            PagoMensual.id_contrato == c.id,
            tuple_(PagoMensual.anio, PagoMensual.mes).in_(meses)
        ).all() if meses else []

        pagos_map = {(p.anio, p.mes): p for p in pagos_db}

        # Al día: ningún pago vencido sin pagar
        todos_pagos = db.query(PagoMensual).filter(
            PagoMensual.id_contrato == c.id,
            PagoMensual.pagado == False,
        ).all()

        for p in todos_pagos:
            vencido = p.anio < hoy_local.year or (p.anio == hoy_local.year and p.mes < hoy_local.month)
            vencido_este_mes = (p.anio == hoy_local.year and p.mes == hoy_local.month and dia_hoy > 10)
            if vencido or vencido_este_mes:
                al_dia = False
                break

        # Pagos trimestre
        for anio_m, mes_m in meses:
            pago = pagos_map.get((anio_m, mes_m))
            if not pago:
                pagos_trimestre[f"{anio_m}-{mes_m:02d}"] = "no_aplica"
                continue
            vencido = anio_m < hoy_local.year or (anio_m == hoy_local.year and mes_m < hoy_local.month)
            vencido_este_mes = (anio_m == hoy_local.year and mes_m == hoy_local.month and dia_hoy > 10)
            if pago.pagado:
                pagos_trimestre[f"{anio_m}-{mes_m:02d}"] = "pagado"
            elif vencido or vencido_este_mes:
                pagos_trimestre[f"{anio_m}-{mes_m:02d}"] = "atrasado"
            else:
                pagos_trimestre[f"{anio_m}-{mes_m:02d}"] = "pendiente"


        ajustes_aplicados = []
        ajustes_db = db.query(AjusteContrato).filter(
            AjusteContrato.id_contrato == c.id
        ).all()
        ajustes_aplicados = [
            {"anio": a.fecha.year, "mes": a.fecha.month}
            for a in ajustes_db
        ]

    return {
        "id": c.id,
        "id_propiedad": c.id_propiedad,
        "id_inquilino": c.id_inquilino,
        "fecha_inicio": c.fecha_inicio,
        "fecha_fin": fecha_fin,
        "duracion_meses": c.duracion_meses,
        "monto_inicial": c.monto_inicial,
        "monto_actual": c.monto_actual,
        "frecuencia_ajuste_meses": c.frecuencia_ajuste_meses,
        "ajustes_aplicados": ajustes_aplicados,
        "indice_ajuste": c.indice_ajuste,
        "porcentaje_fijo": c.porcentaje_fijo,
        "forma_pago": c.forma_pago,
        "porcentaje_honorario": c.porcentaje_honorario,
        "estado": c.estado,
        "notas": c.notas,
        "proximo_ajuste": None,
        "proximo_ajuste_mes": proximo_ajuste_mes,
        "proximo_ajuste_anio": proximo_ajuste_anio,
        "dias_para_vencimiento": dias_vencimiento,
        "dias_para_proximo_ajuste": dias_ajuste,
        "propiedad": c.propiedad,
        "inquilino": c.inquilino,
        "propietario": c.propiedad.propietario,
        "garantes": c.garantes,
        "servicios": c.servicios,
        "al_dia": al_dia,
        "pagos_trimestre": pagos_trimestre,
        "meses_trimestre": [{"anio": a, "mes": m} for a, m in meses],
    }