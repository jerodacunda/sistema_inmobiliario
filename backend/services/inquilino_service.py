from fastapi import HTTPException
from sqlalchemy.orm import Session
from typing import Optional

from logger import logger
from models.inquilino import Inquilino
from models.usuario import Usuario
from schemas.inquilino import (
    InquilinoCreate,
    InquilinoUpdate
)
from utils.search import aplicar_busqueda_tokenizada


def listar(
    db: Session,
    buscar: Optional[str] = None
):
    q = db.query(Inquilino)

    if buscar:
        q = aplicar_busqueda_tokenizada(
            q,
            buscar,
            [
                Inquilino.nombre,
                Inquilino.apellido,
                Inquilino.dni,
                Inquilino.email,
                Inquilino.telefono,
            ]
        )

    return q.order_by(
        Inquilino.apellido,
        Inquilino.nombre
    ).all()


def crear(
    db: Session,
    usuario: Usuario,
    data: InquilinoCreate
):
    logger.info(
        f"Usuario id={usuario.id} | "
        f"Intento crear inquilino dni={data.dni}"
    )

    existente = db.query(Inquilino).filter(
        Inquilino.dni == data.dni
    ).first()

    if existente:

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Creación rechazada: "
            f"inquilino existente dni={data.dni}"
        )

        raise HTTPException(
            status_code=400,
            detail="Ya existe un inquilino con ese DNI"
        )

    try:

        obj = Inquilino(
            **data.model_dump()
        )

        db.add(obj)

        db.commit()

        db.refresh(obj)

        logger.info(
            f"Usuario id={usuario.id} | "
            f"Inquilino creado id={obj.id} "
            f"dni={obj.dni}"
        )

        return obj

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} | "
            f"Error creando inquilino "
            f"dni={data.dni}"
        )

        raise


def actualizar(
    db: Session,
    usuario: Usuario,
    inquilino_id: int,
    data: InquilinoUpdate
):
    logger.info(
        f"Usuario id={usuario.id} | "
        f"Intento actualizar inquilino "
        f"id={inquilino_id}"
    )

    obj = db.query(Inquilino).filter(
        Inquilino.id == inquilino_id
    ).first()

    if not obj:

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Inquilino inexistente "
            f"id={inquilino_id}"
        )

        raise HTTPException(
            status_code=404,
            detail="Inquilino no encontrado"
        )

    payload = data.model_dump(
        exclude_none=True
    )

    logger.info(
        f"Usuario id={usuario.id} | "
        f"Actualizando inquilino "
        f"id={inquilino_id} "
        f"campos={list(payload.keys())}"
    )

    try:

        for field, value in payload.items():
            setattr(
                obj,
                field,
                value
            )

        db.commit()

        db.refresh(obj)

        logger.info(
            f"Usuario id={usuario.id} | "
            f"Inquilino actualizado "
            f"correctamente "
            f"id={inquilino_id}"
        )

        return obj

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} | "
            f"Error actualizando "
            f"inquilino id={inquilino_id}"
        )

        raise


def eliminar(
    db: Session,
    usuario: Usuario,
    inquilino_id: int
):
    logger.info(
        f"Usuario id={usuario.id} | "
        f"Intento eliminar inquilino "
        f"id={inquilino_id}"
    )

    obj = db.query(Inquilino).filter(
        Inquilino.id == inquilino_id
    ).first()

    if not obj:

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"Inquilino inexistente "
            f"id={inquilino_id}"
        )

        raise HTTPException(
            status_code=404,
            detail="Inquilino no encontrado"
        )

    if obj.contratos:

        logger.warning(
            f"Usuario id={usuario.id} | "
            f"No se puede eliminar "
            f"inquilino id={inquilino_id}: "
            f"contratos_asociados={len(obj.contratos)}"
        )

        raise HTTPException(
            status_code=400,
            detail="No se puede eliminar: el inquilino tiene alquileres asociados"
        )

    try:

        db.delete(obj)

        db.commit()

        logger.info(
            f"Usuario id={usuario.id} | "
            f"Inquilino eliminado "
            f"id={inquilino_id}"
        )

        return {"ok": True}

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} | "
            f"Error eliminando "
            f"inquilino id={inquilino_id}"
        )

        raise