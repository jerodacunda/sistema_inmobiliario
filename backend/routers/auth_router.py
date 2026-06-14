from fastapi import APIRouter, Depends
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session
from typing import List
from auth import (
    get_current_user,
    require_admin
)
from models.database import get_db
from models.usuario import Usuario
from schemas.auth import Token
from schemas.usuario import CambiarPasswordPropia,UsuarioCreate,UsuarioOut,UsuarioUpdate
from services import auth_service, usuario_service


router = APIRouter(
    prefix="/api/auth",
    tags=["auth"]
)


@router.post("/login", response_model=Token)
def login(
    form: OAuth2PasswordRequestForm = Depends(),
    db: Session = Depends(get_db)
):
    return auth_service.login(db=db, username=form.username, password=form.password)


@router.get("/me", response_model=UsuarioOut)
def me(
    current_user: Usuario = Depends(get_current_user)
):
    return current_user


@router.get("/usuarios", response_model=List[UsuarioOut])
def listar_usuarios(
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin)
):
    return usuario_service.listar(db=db)


@router.get("/usuarios/{user_id}", response_model=UsuarioOut)
def obtener_usuario(
    user_id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(require_admin)
):
    return usuario_service.obtener(db=db, user_id=user_id)


@router.post("/usuarios", response_model=UsuarioOut)
def crear_usuario(
    data: UsuarioCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_admin)
):
    return usuario_service.crear(db=db, usuario=usuario, data=data)


@router.patch("/usuarios/{user_id}", response_model=UsuarioOut)
def actualizar_usuario(
    user_id: int,
    data: UsuarioUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_admin)
):
    return usuario_service.actualizar(db=db, usuario=usuario, user_id=user_id, data=data)


@router.delete("/usuarios/{user_id}")
def eliminar_usuario(
    user_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_admin)
):
    return usuario_service.eliminar(db=db, usuario=usuario, user_id=user_id)


@router.post("/cambiar-password", response_model=UsuarioOut)
def cambiar_password_propia(
    data: CambiarPasswordPropia,
    current_user: Usuario = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return auth_service.cambiar_password_propia(db=db, current_user=current_user, data=data)