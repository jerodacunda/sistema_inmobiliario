from datetime import date
from dateutil.relativedelta import relativedelta
from sqlalchemy.orm import Session
from models.contrato import Contrato, AjusteContrato, PagoMensual
from models.enums import EstadoContrato
from services.helpers.contrato_mapper import contrato_to_dict
from services.helpers.contrato_queries import LOAD_OPTS


def dashboard(
    db: Session,
):
    hoy = date.today()

    contratos_activos = db.query(
        Contrato
    ).options(
        *LOAD_OPTS
    ).filter(
        Contrato.estado == EstadoContrato.ACTIVO
    ).all()

    activos_dict = [
        contrato_to_dict(c, db)
        for c in contratos_activos
    ]

    mes_anterior = hoy - relativedelta(months=1)
    mes_actual = hoy
    mes_proximo = hoy + relativedelta(months=1)

    vencimientos_60 = [
        c for c in activos_dict
        if 0 <= c["dias_para_vencimiento"] <= 60
    ]

    return {
        "total_activos": len(activos_dict),

        "mes_actual": mes_actual.month,
        "anio_actual": mes_actual.year,

        "ajustes_mes_actual":
            _contratos_que_ajustan_en_mes(
                db,
                contratos_activos,
                mes_actual.year,
                mes_actual.month
            )[0],

        "ajustes_mes_proximo":
            _contratos_que_ajustan_en_mes(
                db,
                contratos_activos,
                mes_proximo.year,
                mes_proximo.month
            )[0],

        "resumen_ajustes": [
            _mes_info(db, contratos_activos, hoy, mes_anterior),
            _mes_info(db, contratos_activos, hoy, mes_actual),
            _mes_info(db, contratos_activos, hoy, mes_proximo),
        ],

        "vencimientos_proximos_60_dias":
            len(vencimientos_60),

        "contratos_por_vencer": [
            {
                "id": c["id"],
                "inquilino": f"{c['inquilino'].apellido}, {c['inquilino'].nombre}",
                "propiedad": c["propiedad"].direccion_completa,
                "fecha_fin": c["fecha_fin"],
                "dias_para_vencimiento": c["dias_para_vencimiento"],
                "busqueda":
                    f"{c['propiedad'].direccion_completa} "
                    f"{c['inquilino'].apellido}",
            }
            for c in sorted(
                vencimientos_60,
                key=lambda x: x["dias_para_vencimiento"]
            )
        ],
    }


def impagos_mes(
    db: Session,
    anio: int,
    mes: int,
):
    pagos_impagos = db.query(PagoMensual).filter(
        PagoMensual.anio == anio,
        PagoMensual.mes == mes,
        PagoMensual.pagado == False,
    ).all()

    resultado = []

    for pago in pagos_impagos:

        contrato = db.query(Contrato).options(
            *LOAD_OPTS
        ).filter(
            Contrato.id == pago.id_contrato,
            Contrato.estado == EstadoContrato.ACTIVO,
        ).first()

        if not contrato:
            continue

        propiedad = contrato.propiedad

        busqueda = f"{propiedad.calle} {propiedad.numero}"

        if propiedad.departamento:
            busqueda += f" {propiedad.departamento}"

        busqueda += f" {contrato.inquilino.apellido}"

        resultado.append({
            "id": contrato.id,
            "propiedad": propiedad.direccion_completa,
            "inquilino": f"{contrato.inquilino.apellido}, {contrato.inquilino.nombre}",
            "monto": pago.monto_alquiler + pago.monto_honorario,
            "forma_pago": contrato.forma_pago,
            "busqueda": busqueda,
        })

    return sorted(
        resultado,
        key=lambda x: x["propiedad"]
    )


def _contratos_que_ajustan_en_mes(
    db: Session,
    contratos: list,
    anio: int,
    mes: int,
):
    total = 0
    ajustados = 0

    for contrato in contratos:

        fecha_fin = contrato.fecha_inicio + relativedelta(
            months=contrato.duracion_meses
        )

        fecha = contrato.fecha_inicio + relativedelta(
            months=contrato.frecuencia_ajuste_meses
        )

        while fecha < fecha_fin:

            if fecha.year == anio and fecha.month == mes:

                total += 1

                ajuste = db.query(
                    AjusteContrato
                ).filter(
                    AjusteContrato.id_contrato == contrato.id,
                    AjusteContrato.fecha == date(anio, mes, 1),
                ).first()

                if ajuste:
                    ajustados += 1

                break

            fecha += relativedelta(
                months=contrato.frecuencia_ajuste_meses
            )

    return total, ajustados


def _mes_info(
    db: Session,
    contratos: list,
    hoy: date,
    fecha_ref: date,
):
    total, ajustados = _contratos_que_ajustan_en_mes(
        db=db,
        contratos=contratos,
        anio=fecha_ref.year,
        mes=fecha_ref.month,
    )

    dia_limite = date(
        fecha_ref.year,
        fecha_ref.month,
        10
    )

    if total == 0:
        estado = "sin_ajustes"

    elif ajustados == total:
        estado = "completo"

    elif hoy > dia_limite:
        estado = "atrasado"

    else:
        estado = "pendiente"

    return {
        "anio": fecha_ref.year,
        "mes": fecha_ref.month,
        "total": total,
        "ajustados": ajustados,
        "estado": estado,
    }


