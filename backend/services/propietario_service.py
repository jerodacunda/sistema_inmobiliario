from fastapi import HTTPException
from sqlalchemy.orm import Session
from typing import Optional
from models.propietario import Propietario
from models.usuario import Usuario
from schemas.propietario import PropietarioCreate, PropietarioUpdate
from utils.search import aplicar_busqueda_tokenizada
from logger import logger


def listar(
    db: Session,
    buscar: Optional[str]
):

    q = db.query(Propietario)

    if buscar:
        q = aplicar_busqueda_tokenizada(
            q,
            buscar,
            [
                Propietario.nombre,
                Propietario.apellido,
                Propietario.dni,
                Propietario.email,
                Propietario.telefono,
            ]
        )

    return q.order_by(
        Propietario.apellido,
        Propietario.nombre
    ).all()


def obtener(
    db: Session,
    propietario_id: int
):

    obj = db.query(Propietario).filter(
        Propietario.id == propietario_id
    ).first()

    if not obj:
        raise HTTPException(
            status_code=404,
            detail="Propietario no encontrado"
        )

    return obj


def crear(
    db: Session,
    usuario: Usuario,
    data: PropietarioCreate
):

    logger.info(
        f"Usuario id={usuario.id} "
        f"Intento crear propietario "
        f"dni={data.dni}"
    )

    existente = db.query(Propietario).filter(
        Propietario.dni == data.dni
    ).first()

    if existente:

        logger.warning(
            f"Usuario id={usuario.id} "
            f"Creacion rechazada dni duplicado={data.dni}"
        )

        raise HTTPException(
            status_code=400,
            detail="Ya existe un propietario con ese DNI"
        )

    try:

        obj = Propietario(
            **data.model_dump()
        )

        db.add(obj)

        db.commit()

        db.refresh(obj)

        logger.info(
            f"Usuario id={usuario.id} "
            f"Propietario creado id={obj.id}"
        )

        return obj

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} "
            f"Error creando propietario"
        )

        raise


def actualizar(
    db: Session,
    usuario: Usuario,
    propietario_id: int,
    data: PropietarioUpdate
):

    logger.info(
        f"Usuario id={usuario.id} "
        f"Intento actualizar propietario "
        f"id={propietario_id}"
    )

    obj = obtener(
        db,
        propietario_id
    )

    payload = data.model_dump(
        exclude_none=True
    )

    logger.info(
        f"Usuario id={usuario.id} "
        f"Campos actualizados="
        f"{list(payload.keys())}"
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
            f"Usuario id={usuario.id} "
            f"Propietario actualizado "
            f"id={propietario_id}"
        )

        return obj

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} "
            f"Error actualizando propietario "
            f"id={propietario_id}"
        )

        raise


def eliminar(
    db: Session,
    usuario: Usuario,
    propietario_id: int
):

    logger.info(
        f"Usuario id={usuario.id} "
        f"Intento eliminar propietario "
        f"id={propietario_id}"
    )

    obj = obtener(
        db,
        propietario_id
    )

    if obj.propiedades:

        logger.warning(
            f"Usuario id={usuario.id} "
            f"Eliminacion rechazada "
            f"propiedades={len(obj.propiedades)}"
        )

        raise HTTPException(
            status_code=400,
            detail=(
                "No se puede eliminar: "
                "el propietario tiene propiedades asociadas"
            )
        )

    try:

        db.delete(obj)

        db.commit()

        logger.info(
            f"Usuario id={usuario.id} "
            f"Propietario eliminado "
            f"id={propietario_id}"
        )

        return {"ok": True}

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} "
            f"Error eliminando propietario "
            f"id={propietario_id}"
        )

        raise