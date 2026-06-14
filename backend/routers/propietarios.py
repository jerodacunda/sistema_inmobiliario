from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from models.usuario import Usuario
from models.database import get_db
from schemas.propietario import PropietarioCreate, PropietarioOut, PropietarioUpdate
from services import propietario_service
from auth import get_current_user

router = APIRouter(prefix="/api/propietarios", tags=["propietarios"])


@router.get("/{id}", response_model=PropietarioOut)
def obtener(id: int, 
            db: Session = Depends(get_db), 
            _: Usuario = Depends(get_current_user)
):
    return propietario_service.obtener(db=db, propietario_id=id)


@router.get("", response_model=List[PropietarioOut])
def listar(
    buscar: Optional[str] = Query(None, description="Buscar por nombre, apellido o DNI"),
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
):
    return propietario_service.listar(db=db, buscar=buscar)


@router.post("", response_model=PropietarioOut)
def crear(
    data: PropietarioCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return propietario_service.crear(db=db, usuario=usuario, data=data)


@router.patch("/{id}", response_model=PropietarioOut)
def actualizar(
    id: int,
    data: PropietarioUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return propietario_service.actualizar(db=db, usuario=usuario, propietario_id=id, data=data)


@router.delete("/{id}")
def eliminar(
    id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return propietario_service.eliminar(db=db, usuario=usuario, propietario_id=id)