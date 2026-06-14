from fastapi import HTTPException
from sqlalchemy.orm import Session, joinedload
from typing import Optional
from datetime import date
from dateutil.relativedelta import relativedelta
from services.indice_service import calcular_indice_efectivo
from services.helpers.contrato_queries import LOAD_OPTS
from models.contrato import Contrato, AjusteContrato
from models.usuario import Usuario
from models.enums import EstadoContrato, IndiceAjuste
from schemas.ajuste import AjusteCreate
from logger import logger


def obtener_indice_ajuste(
    db: Session,
    contrato_id: int,
    mes: Optional[int],
    anio: Optional[int],
):
    contrato = db.query(Contrato).filter(
        Contrato.id == contrato_id
    ).first()

    if not contrato:

        raise HTTPException(
            status_code=404,
            detail="Alquiler no encontrado"
        )

    hoy = date.today()

    mes_consulta = mes or hoy.month
    anio_consulta = anio or hoy.year

    fecha_ajuste = date(
        anio_consulta,
        mes_consulta,
        1
    )

    try:

        porcentaje, meses_utilizados = (
            _calcular_porcentaje_ajuste(
                db=db,
                contrato=contrato,
                fecha_ajuste=fecha_ajuste,
            )
        )

        return {
            "porcentaje": porcentaje,
            "fuente": contrato.indice_ajuste.value,
            "mes": mes_consulta,
            "anio": anio_consulta,
            "frecuencia": contrato.frecuencia_ajuste_meses,
            "meses_utilizados": meses_utilizados,
        }

    except HTTPException as e:

        return {
            "porcentaje": None,
            "fuente": contrato.indice_ajuste.value,
            "mes": mes_consulta,
            "anio": anio_consulta,
            "frecuencia": contrato.frecuencia_ajuste_meses,
            "aviso": e.detail,
        }


def _validar_fecha_ajuste(
    fecha_ajuste: date,
):
    hoy = date.today()

    hoy_mes = date(
        hoy.year,
        hoy.month,
        1
    )

    mes_limite = hoy_mes + relativedelta(
        months=1
    )

    if fecha_ajuste > mes_limite:

        logger.warning(
            "Validación ajuste rechazada: "
            f"fecha={fecha_ajuste} "
            f"supera límite={mes_limite}"
        )

        raise HTTPException(
            status_code=400,
            detail=(
                "No se puede aplicar una actualización "
                "con más de un mes de anticipación"
            )
        )


def _calcular_porcentaje_ajuste(
    contrato: Contrato,
    fecha_ajuste: date,
    db: Session,
    cache_indices: dict | None = None,
):
    if contrato.indice_ajuste == IndiceAjuste.FIJO:

        return (
            contrato.porcentaje_fijo,
            []
        )

    key = (
        contrato.indice_ajuste.value,
        contrato.frecuencia_ajuste_meses,
    )

    if (
        cache_indices is not None
        and key in cache_indices
    ):

        resultado = cache_indices[key]

    else:

        resultado = calcular_indice_efectivo(
            db=db,
            anio=fecha_ajuste.year,
            mes=fecha_ajuste.month,
            tipo=contrato.indice_ajuste.value,
            frecuencia=contrato.frecuencia_ajuste_meses,
        )

    return (
        resultado["indice"],
        resultado["meses"]
    )


def _actualizar_pagos_futuros(
    contrato: Contrato,
    fecha_ajuste: date,
    monto_nuevo: float,
):
    pagos_actualizados = 0

    for pago in contrato.pagos:

        fecha_pago = date(
            pago.anio,
            pago.mes,
            1
        )

        if (
            not pago.pagado
            and not pago.monto_editado
            and fecha_pago >= fecha_ajuste
        ):

            pago.monto_alquiler = monto_nuevo

            pago.monto_honorario = round(
                monto_nuevo
                * contrato.porcentaje_honorario
                / 100,
                2
            )

            pagos_actualizados += 1

    return pagos_actualizados


def _validar_mes_ajustable(
    contrato: Contrato,
    fecha_ajuste: date,
):

    if not _contrato_ajusta_en_mes(
        contrato=contrato,
        anio=fecha_ajuste.year,
        mes=fecha_ajuste.month,
    ):
        
        logger.warning(
            "Validación ajuste rechazada: "
            f"contrato={contrato.id} "
            f"fecha={fecha_ajuste} "
            f"mes inválido para frecuencia={contrato.frecuencia_ajuste_meses}"
        )

        raise HTTPException(
            status_code=400,
            detail=(
                f"El mes seleccionado no es válido "
                f"para el alquiler de "
                f"{contrato.propiedad.direccion_completa}"
            )
        )
    

def _validar_historial_ajustes(
    contrato: Contrato,
    fecha_ajuste: date,
    db: Session,
):
    ya = db.query(AjusteContrato).filter(
        AjusteContrato.id_contrato == contrato.id,
        AjusteContrato.fecha == fecha_ajuste,
    ).first()

    if ya:
        
        logger.warning(
            "Validación ajuste rechazada: "
            f"contrato={contrato.id} "
            f"fecha={fecha_ajuste} "
            "ajuste ya existente"
        )

        raise HTTPException(
            status_code=400,
            detail=(
                f"El alquiler de "
                f"{contrato.propiedad.direccion_completa} "
                f"ya tiene la actualización aplicada"
            )
        )

    posterior = db.query(AjusteContrato).filter(
        AjusteContrato.id_contrato == contrato.id,
        AjusteContrato.fecha > fecha_ajuste,
    ).first()

    if posterior:

        logger.warning(
            "Validación ajuste rechazada: "
            f"contrato={contrato.id} "
            f"fecha={fecha_ajuste} "
            "ajuste ya existente"
        )

        raise HTTPException(
            status_code=400,
            detail=(
                f"El alquiler de "
                f"{contrato.propiedad.direccion_completa} "
                f"tiene una actualización posterior aplicada"
            )
        )

    fecha_iter = contrato.fecha_inicio + relativedelta(
        months=contrato.frecuencia_ajuste_meses
    )

    while fecha_iter < fecha_ajuste:

        previo = db.query(AjusteContrato).filter(
            AjusteContrato.id_contrato == contrato.id,
            AjusteContrato.fecha == date(
                fecha_iter.year,
                fecha_iter.month,
                1
            )
        ).first()

        if not previo:

            logger.warning(
                "Validación ajuste rechazada: "
                f"contrato={contrato.id} "
                f"faltante ajuste previo "
                f"{fecha_iter.month:02d}/{fecha_iter.year}"
            )

            raise HTTPException(
                status_code=400,
                detail=(
                    f"{contrato.propiedad.direccion_completa} "
                    f"tiene ajustes pendientes previos "
                    f"({fecha_iter.month:02d}/{fecha_iter.year})"
                )
            )

        fecha_iter += relativedelta(
            months=contrato.frecuencia_ajuste_meses
        )


def _aplicar_ajuste_contrato(
    contrato: Contrato,
    fecha_ajuste: date,
    porcentaje: float,
    meses_utilizados: list,
    notas: str,
):

    monto_anterior = contrato.monto_actual

    monto_nuevo = round(
        monto_anterior * (1 + porcentaje / 100),
        2
    )

    ajuste = _crear_ajuste(
        contrato=contrato,
        fecha_ajuste=fecha_ajuste,
        porcentaje=porcentaje,
        notas=notas,
        meses_utilizados=meses_utilizados,
    )

    pagos_actualizados = _actualizar_pagos_futuros(
        contrato=contrato,
        fecha_ajuste=fecha_ajuste,
        monto_nuevo=monto_nuevo,
    )

    return {
        "ajuste": ajuste,
        "monto_anterior": monto_anterior,
        "monto_nuevo": monto_nuevo,
        "pagos_actualizados": pagos_actualizados,
    }


def _contrato_ajusta_en_mes(
    contrato: Contrato,
    anio: int,
    mes: int,
) -> bool:

    meses_desde_inicio = (
        (anio - contrato.fecha_inicio.year) * 12
        + (mes - contrato.fecha_inicio.month)
    )

    if meses_desde_inicio <= 0:
        return False

    if (
        meses_desde_inicio
        % contrato.frecuencia_ajuste_meses
        != 0
    ):
        return False

    fecha_consulta = date(
        anio,
        mes,
        1
    )

    fecha_fin = contrato.fecha_inicio + relativedelta(
        months=contrato.duracion_meses
    )

    return fecha_consulta < fecha_fin


def registrar_ajuste(
    db: Session,
    usuario: Usuario,
    contrato_id: int,
    data: AjusteCreate,
):
    logger.info(
        f"Usuario id={usuario.id} | "
        f"Intento registrar ajuste contrato={contrato_id} "
        f"fecha={data.fecha}"
    )

    contrato = db.query(Contrato).options(
        joinedload(Contrato.pagos),
        joinedload(Contrato.propiedad),
    ).filter(
        Contrato.id == contrato_id
    ).first()

    if not contrato:

        raise HTTPException(
            status_code=404,
            detail="Alquiler no encontrado"
        )

    if contrato.estado != EstadoContrato.ACTIVO:

        raise HTTPException(
            status_code=400,
            detail="Solo se pueden aplicar actualizaciones en alquileres activos"
        )

    try:

        fecha_ajuste = data.fecha.replace(
            day=1
        )

        _validar_fecha_ajuste(
            fecha_ajuste=fecha_ajuste,
        )

        _validar_mes_ajustable(
            contrato=contrato,
            fecha_ajuste=fecha_ajuste,
        )

        _validar_historial_ajustes(
            contrato=contrato,
            fecha_ajuste=fecha_ajuste,
            db=db,
        )

        porcentaje, meses_utilizados = (
            _calcular_porcentaje_ajuste(
                db=db,
                contrato=contrato,
                fecha_ajuste=fecha_ajuste,
            )
        )

        resultado = _aplicar_ajuste_contrato(
            contrato=contrato,
            fecha_ajuste=fecha_ajuste,
            porcentaje=porcentaje,
            meses_utilizados=meses_utilizados,
            notas=data.notas,
        )

        ajuste = resultado["ajuste"]
        monto_anterior = resultado["monto_anterior"]
        monto_nuevo = resultado["monto_nuevo"]
        pagos_actualizados = resultado["pagos_actualizados"]

        db.add(ajuste)

        db.commit()

        db.refresh(ajuste)

        logger.info(
            f"Usuario id={usuario.id} | "
            f"Ajuste aplicado contrato={contrato_id} "
            f"ajuste_id={ajuste.id} "
            f"monto={monto_anterior}->{monto_nuevo} "
            f"pagos_actualizados={pagos_actualizados}"
        )

        return ajuste

    except HTTPException as e:

        db.rollback()

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Ajuste rechazado contrato={contrato_id} | "
            f"{e.detail}"
        )

        raise

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} | "
            f"Error registrando ajuste "
            f"contrato={contrato_id}"
        )

        raise


def contratos_que_ajustan(
    db: Session,
    anio: int,
    mes: int,
):
    fecha_ajuste = date(
        anio,
        mes,
        1
    )

    contratos = db.query(Contrato).options(
        *LOAD_OPTS
    ).filter(
        Contrato.estado == EstadoContrato.ACTIVO
    ).all()

    ids = [c.id for c in contratos]

    ajustes_existentes = {
        a.id_contrato: a
        for a in db.query(AjusteContrato).filter(
            AjusteContrato.id_contrato.in_(ids),
            AjusteContrato.fecha == fecha_ajuste,
        ).all()
    }

    resultado = []

    for contrato in contratos:

        if not _contrato_ajusta_en_mes(
            contrato=contrato,
            anio=anio,
            mes=mes,
        ):
            continue

        ajuste = ajustes_existentes.get(
            contrato.id
        )

        resultado.append({
            "id": contrato.id,
            "propiedad": contrato.propiedad.direccion_completa,
            "inquilino": (
                f"{contrato.inquilino.apellido}, "
                f"{contrato.inquilino.nombre}"
            ),
            "monto_actual": contrato.monto_actual,
            "indice_ajuste": contrato.indice_ajuste,
            "frecuencia_ajuste_meses": contrato.frecuencia_ajuste_meses,
            "porcentaje_fijo": contrato.porcentaje_fijo,

            "ajuste_aplicado": ajuste is not None,

            "porcentaje_aplicado": (
                ajuste.porcentaje_aplicado
                if ajuste else None
            ),

            "monto_anterior": (
                ajuste.monto_anterior
                if ajuste else None
            ),

            "monto_nuevo": (
                ajuste.monto_nuevo
                if ajuste else None
            ),

            "meses_utilizados": (
                ajuste.meses_utilizados
                if ajuste else None
            ),
        })

    return resultado


def _crear_ajuste(
    contrato: Contrato,
    fecha_ajuste: date,
    porcentaje: float,
    meses_utilizados: list,
    notas: str,
) -> tuple[AjusteContrato, float, float]:

    monto_anterior = contrato.monto_actual

    monto_nuevo = round(
        monto_anterior * (1 + porcentaje / 100),
        2
    )

    ajuste = AjusteContrato(
        id_contrato=contrato.id,
        fecha=fecha_ajuste,
        fecha_aplicacion=date.today(),
        monto_anterior=monto_anterior,
        monto_nuevo=monto_nuevo,
        porcentaje_aplicado=porcentaje,
        notas=notas,
        meses_utilizados=meses_utilizados,
    )

    contrato.monto_actual = monto_nuevo

    return ajuste


def aplicar_ajustes_mensuales(
    db: Session,
    usuario: Usuario,
    anio: int,
    mes: int,
    ids: list[int],
):
    logger.info(
        f"Usuario id={usuario.id} | "
        f"Intento ajuste masivo "
        f"{mes:02d}/{anio} "
        f"contratos={len(ids)}"
    )

    if not ids:

        raise HTTPException(
            status_code=400,
            detail="No se seleccionaron alquileres"
        )

    try:

        fecha_ajuste = date(
            anio,
            mes,
            1
        )

        _validar_fecha_ajuste(
            fecha_ajuste=fecha_ajuste,
        )

        contratos = db.query(Contrato).options(
            joinedload(Contrato.propiedad),
            joinedload(Contrato.pagos),
        ).filter(
            Contrato.id.in_(ids),
            Contrato.estado == EstadoContrato.ACTIVO,
        ).all()

        resultados = []

        # ---------- VALIDACIONES ----------

        for contrato in contratos:

            _validar_mes_ajustable(
                contrato=contrato,
                fecha_ajuste=fecha_ajuste,
            )

            _validar_historial_ajustes(
                db=db,
                contrato=contrato,
                fecha_ajuste=fecha_ajuste,
            )

        # ---------- APLICACIÓN ----------

        for contrato in contratos:

            porcentaje, meses_utilizados = (
                _calcular_porcentaje_ajuste(
                    db=db,
                    contrato=contrato,
                    fecha_ajuste=fecha_ajuste,
                )
            )

            monto_anterior = contrato.monto_actual

            monto_nuevo = round(
                monto_anterior
                * (1 + porcentaje / 100),
                2
            )

            ajuste = _crear_ajuste(
                contrato=contrato,
                fecha_ajuste=fecha_ajuste,
                porcentaje=porcentaje,
                notas=f"Ajuste masivo {mes}/{anio}",
                meses_utilizados=meses_utilizados,
            )

            db.add(ajuste)

            pagos_actualizados = (
                _actualizar_pagos_futuros(
                    contrato=contrato,
                    fecha_ajuste=fecha_ajuste,
                    monto_nuevo=monto_nuevo,
                )
            )

            logger.info(
                f"Usuario id={usuario.id} | "
                f"Contrato={contrato.id} "
                f"pagos_actualizados={pagos_actualizados}"
            )

            resultados.append({
                "id": contrato.id,
                "propiedad": contrato.propiedad.direccion_completa,
                "monto_anterior": monto_anterior,
                "monto_nuevo": monto_nuevo,
                "porcentaje": porcentaje,
                "frecuencia": contrato.frecuencia_ajuste_meses,
                "meses_utilizados": meses_utilizados,
            })

        db.commit()

        logger.info(
            f"Usuario id={usuario.id} | "
            f"Ajuste masivo OK "
            f"cantidad={len(resultados)}"
        )

        return {
            "aplicados": resultados
        }

    except HTTPException as e:
        db.rollback()
        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Ajuste masivo rechazado "
            f"{mes:02d}/{anio} | "
            f"{e.detail}"
        )
        raise

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} | "
            f"Error ajuste masivo "
            f"{mes:02d}/{anio}"
        )

        raise


def historial_ajustes(
    db: Session,
    contrato_id: int,
):
    contrato = db.query(
        Contrato
    ).filter(
        Contrato.id == contrato_id
    ).first()

    if not contrato:

        raise HTTPException(
            status_code=404,
            detail="Alquiler no encontrado"
        )

    return db.query(
        AjusteContrato
    ).filter(
        AjusteContrato.id_contrato == contrato_id
    ).order_by(
        AjusteContrato.fecha
    ).all()


def _obtener_ultimo_ajuste(
    db: Session,
    contrato_id: int,
):
    return db.query(
        AjusteContrato
    ).filter(
        AjusteContrato.id_contrato == contrato_id
    ).order_by(
        AjusteContrato.fecha.desc()
    ).first()


def _revertir_pagos_desde_ajuste(
    contrato: Contrato,
    fecha_ajuste: date,
    monto_restaurado: float,
):
    pagos_modificados = 0

    for pago in contrato.pagos:

        if pago.pagado:
            continue

        if pago.monto_editado:
            continue

        if date(
            pago.anio,
            pago.mes,
            1
        ) < fecha_ajuste:
            continue

        pago.monto_alquiler = monto_restaurado

        pago.monto_honorario = round(
            monto_restaurado
            * contrato.porcentaje_honorario
            / 100,
            2
        )

        pagos_modificados += 1

    return pagos_modificados


def deshacer_ajuste(
    db: Session,
    usuario: Usuario,
    contrato_id: int,
    ajuste_id: int,
):
    logger.info(
        f"Usuario id={usuario.id} | "
        f"Intento deshacer ajuste "
        f"id={ajuste_id} contrato={contrato_id}"
    )

    contrato = db.query(Contrato).options(
        joinedload(Contrato.pagos)
    ).filter(
        Contrato.id == contrato_id
    ).first()

    if not contrato:

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Deshacer ajuste fallido: "
            f"contrato inexistente id={contrato_id}"
        )

        raise HTTPException(
            status_code=404,
            detail="Alquiler no encontrado"
        )

    ultimo = _obtener_ultimo_ajuste(
        db=db,
        contrato_id=contrato_id,
    )

    if not ultimo or ultimo.id != ajuste_id:

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Deshacer ajuste bloqueado "
            f"contrato={contrato_id} "
            f"ajuste={ajuste_id} "
            f"motivo=no_es_ultimo"
        )

        raise HTTPException(
            status_code=400,
            detail=(
                "Solo se puede deshacer "
                "la última actualización aplicada"
            )
        )

    pago_bloqueante = next(
        (
            p for p in contrato.pagos
            if (
                p.pagado
                and date(
                    p.anio,
                    p.mes,
                    1
                ) >= ultimo.fecha
            )
        ),
        None
    )

    if pago_bloqueante:

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Deshacer ajuste bloqueado "
            f"contrato={contrato_id} "
            f"ajuste={ajuste_id} "
            f"pago_posterior="
            f"{pago_bloqueante.mes:02d}/"
            f"{pago_bloqueante.anio}"
        )

        raise HTTPException(
            status_code=400,
            detail=(
                f"No se puede deshacer: "
                f"el mes "
                f"{pago_bloqueante.mes:02d}/"
                f"{pago_bloqueante.anio} "
                f"ya está pago"
            )
        )

    contrato.monto_actual = (
        ultimo.monto_anterior
    )

    pagos_modificados = (
        _revertir_pagos_desde_ajuste(
            contrato=contrato,
            fecha_ajuste=ultimo.fecha,
            monto_restaurado=ultimo.monto_anterior,
        )
    )

    logger.info(
        f"Usuario id={usuario.id} | "
        f"Revirtiendo ajuste={ajuste_id} "
        f"contrato={contrato_id} "
        f"pagos_actualizados={pagos_modificados}"
    )

    db.delete(ultimo)

    db.commit()

    logger.info(
        f"Usuario id={usuario.id} | "
        f"Ajuste revertido correctamente "
        f"ajuste={ajuste_id} "
        f"contrato={contrato_id}"
    )

    return {
        "ok": True,
        "monto_restaurado": ultimo.monto_anterior,
    }