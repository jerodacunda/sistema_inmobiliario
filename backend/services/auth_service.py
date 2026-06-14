from fastapi import HTTPException
from auth import (
    create_access_token,
    hash_password,
    verify_password
)
from logger import logger
from models.usuario import Usuario
from schemas.usuario import CambiarPasswordPropia


def login(db, username: str, password: str):
    logger.info(f"Intento login usuario={username}")

    user = db.query(Usuario).filter(
        Usuario.email == username,
        Usuario.activo == True
    ).first()

    if not user or not verify_password(
        password,
        user.hashed_password
    ):

        logger.warning(f"Login fallido usuario={username}")

        raise HTTPException(
            status_code=401,
            detail="Credenciales incorrectas"
        )

    token = create_access_token(
        {"sub": str(user.id)}
    )

    logger.info(
        f"Login exitoso "
        f"user_id={user.id}"
    )

    return {
        "access_token": token,
        "token_type": "bearer",
        "usuario": user
    }


def cambiar_password_propia(db, current_user, data: CambiarPasswordPropia):
    logger.info(
        f"Usuario id={current_user.id} "
        f"intento cambiar contraseña"
    )

    if not verify_password(
        data.password_actual,
        current_user.hashed_password
    ):

        logger.warning(
            f"Usuario id={current_user.id} "
            f"password actual incorrecta"
        )

        raise HTTPException(
            status_code=400,
            detail="La contraseña actual es incorrecta"
        )

    if len(data.password_nuevo) < 6:

        raise HTTPException(
            status_code=400,
            detail="La nueva contraseña debe tener al menos 6 caracteres"
        )

    current_user.hashed_password = hash_password(
        data.password_nuevo
    )

    current_user.debe_cambiar_password = False

    db.commit()

    db.refresh(current_user)

    logger.info(
        f"Usuario id={current_user.id} "
        f"cambio contraseña correctamente"
    )

    return current_user