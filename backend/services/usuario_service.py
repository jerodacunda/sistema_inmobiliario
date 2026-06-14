from fastapi import HTTPException
from sqlalchemy.orm import Session

from auth import hash_password
from logger import logger
from models.usuario import Usuario
from schemas.usuario import (
    UsuarioCreate,
    UsuarioUpdate
)


def listar(
    db: Session
):
    return db.query(
        Usuario
    ).all()


def obtener(
    db: Session,
    user_id: int
):
    user = db.query(
        Usuario
    ).filter(
        Usuario.id == user_id
    ).first()

    if not user:

        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )

    return user


def crear(
    db: Session,
    usuario: Usuario,
    data: UsuarioCreate
):
    logger.info(
        f"Usuario id={usuario.id} "
        f"intento crear usuario "
        f"email={data.email} "
        f"rol={data.rol}"
    )

    existente = db.query(
        Usuario
    ).filter(
        Usuario.email == data.email
    ).first()

    if existente:

        logger.warning(
            f"Usuario id={usuario.id} "
            f"creación rechazada: "
            f"email duplicado={data.email}"
        )

        raise HTTPException(
            status_code=400,
            detail="El email ya está en uso"
        )

    try:

        user = Usuario(
            nombre=data.nombre,
            email=data.email,
            hashed_password=hash_password(
                data.password
            ),
            rol=data.rol,
            debe_cambiar_password=True,
        )

        db.add(user)

        db.commit()

        db.refresh(user)

        logger.info(
            f"Usuario id={usuario.id} "
            f"creó usuario nuevo "
            f"user_id={user.id} "
            f"email={user.email}"
        )

        return user

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} "
            f"error creando usuario "
            f"email={data.email}"
        )

        raise


def actualizar(
    db: Session,
    usuario: Usuario,
    user_id: int,
    data: UsuarioUpdate
):
    logger.info(
        f"Usuario id={usuario.id} "
        f"intento actualizar usuario "
        f"id={user_id}"
    )

    user = db.query(
        Usuario
    ).filter(
        Usuario.id == user_id
    ).first()

    if not user:

        logger.warning(
            f"Usuario id={usuario.id} "
            f"actualización fallida: "
            f"user_id={user_id} inexistente"
        )

        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )

    payload = data.model_dump(
        exclude_none=True
    )

    logger.info(
        f"Usuario id={usuario.id} "
        f"actualizando user_id={user_id} "
        f"campos={list(payload.keys())}"
    )

    try:

        for field, value in payload.items():

            if field == "password":

                logger.info(
                    f"Usuario id={usuario.id} "
                    f"reseteando password "
                    f"user_id={user_id}"
                )

                user.hashed_password = hash_password(
                    value
                )

                user.debe_cambiar_password = False

            else:

                setattr(
                    user,
                    field,
                    value
                )

        db.commit()

        db.refresh(user)

        logger.info(
            f"Usuario id={usuario.id} "
            f"actualizó correctamente "
            f"user_id={user.id}"
        )

        return user

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} "
            f"error actualizando "
            f"user_id={user_id}"
        )

        raise


def eliminar(
    db: Session,
    usuario: Usuario,
    user_id: int
):
    logger.info(
        f"Usuario id={usuario.id} "
        f"intento eliminar usuario "
        f"id={user_id}"
    )

    target = db.query(
        Usuario
    ).filter(
        Usuario.id == user_id
    ).first()

    if not target:

        logger.warning(
            f"Usuario id={usuario.id} "
            f"usuario inexistente "
            f"id={user_id}"
        )

        raise HTTPException(
            status_code=404,
            detail="Usuario no encontrado"
        )

    if target.id == usuario.id:

        raise HTTPException(
            status_code=400,
            detail="No podés eliminar tu propio usuario"
        )

    admins = db.query(
        Usuario
    ).filter(
        Usuario.rol == "ADMIN",
        Usuario.activo == True
    ).count()

    if (
        target.rol == "ADMIN"
        and admins <= 1
    ):

        raise HTTPException(
            status_code=400,
            detail="No se puede eliminar el último administrador"
        )

    nombre = target.nombre

    try:

        db.delete(
            target
        )

        db.commit()

        logger.info(
            f"Usuario id={usuario.id} "
            f"eliminó usuario "
            f"id={user_id} "
            f"nombre={nombre}"
        )

        return {
            "ok": True
        }

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} "
            f"error eliminando "
            f"user_id={user_id}"
        )

        raise