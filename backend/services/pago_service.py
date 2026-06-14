from fastapi import HTTPException
from sqlalchemy.orm import Session
from models.contrato import Contrato, PagoMensual
from models.usuario import Usuario
from schemas.pago import PagoMensualUpdate
from logger import logger


def listar_pagos(
    db: Session,
    contrato_id: int,
):
    contrato = db.query(Contrato).filter(
        Contrato.id == contrato_id
    ).first()

    if not contrato:

        raise HTTPException(
            status_code=404,
            detail="Alquiler no encontrado"
        )

    return db.query(
        PagoMensual
    ).filter(
        PagoMensual.id_contrato == contrato_id
    ).order_by(
        PagoMensual.anio,
        PagoMensual.mes
    ).all()


def actualizar_pago(
    db: Session,
    usuario: Usuario,
    contrato_id: int,
    pago_id: int,
    data: PagoMensualUpdate,
):
    logger.info(
        f"Usuario id={usuario.id} | "
        f"Intento actualizar pago id={pago_id} "
        f"contrato={contrato_id}"
    )

    pago = db.query(
        PagoMensual
    ).filter(
        PagoMensual.id == pago_id,
        PagoMensual.id_contrato == contrato_id
    ).first()

    if not pago:

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Pago inexistente id={pago_id} "
            f"contrato={contrato_id}"
        )

        raise HTTPException(
            status_code=404,
            detail="Pago no encontrado"
        )

    try:

        cambios = data.model_dump(
            exclude_unset=True
        )

        accion = "actualizar pago"

        if "pagado" in cambios:

            if cambios["pagado"] is True:
                accion = "marcar pago como PAGADO"

            elif cambios["pagado"] is False:
                accion = "desmarcar pago"

        logger.info(
            f"Usuario id={usuario.id} | "
            f"Accion='{accion}' "
            f"pago id={pago_id} "
            f"periodo={pago.mes:02d}/{pago.anio} "
            f"contrato={contrato_id} "
            f"campos={list(cambios.keys())}"
        )

        for field, value in cambios.items():

            setattr(
                pago,
                field,
                value
            )

        db.commit()
        db.refresh(pago)

        logger.info(
            f"Usuario id={usuario.id} | "
            f"{accion.capitalize()} completado "
            f"pago id={pago_id}"
        )

        return pago

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} | "
            f"Error actualizando pago id={pago_id}"
        )

        raise