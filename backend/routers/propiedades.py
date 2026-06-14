from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from models.database import get_db
from models.usuario import Usuario
from schemas.propiedad import PropiedadCreate, PropiedadOut, PropiedadUpdate
from auth import get_current_user
from services import propiedad_service

router = APIRouter(
    prefix="/api/propiedades",
    tags=["propiedades"]
)


@router.get("", response_model=List[PropiedadOut])
def listar(
    buscar: Optional[str] = Query(None),
    id_propietario: Optional[int] = Query(None),
    filtro_estado: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
):
    return propiedad_service.listar(db=db, buscar=buscar, id_propietario=id_propietario, filtro_estado=filtro_estado)


@router.get("/{id}", response_model=PropiedadOut)
def obtener(id: int,
            db: Session = Depends(get_db),
            _: Usuario = Depends(get_current_user)
):
    return propiedad_service.obtener(db=db, propiedad_id=id)


@router.post("", response_model=PropiedadOut)
def crear(
    data: PropiedadCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return propiedad_service.crear(db=db, usuario=usuario, data=data)


@router.patch("/{id}", response_model=PropiedadOut)
def actualizar(
    id: int,
    data: PropiedadUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return propiedad_service.actualizar(db=db, usuario=usuario, propiedad_id=id, data=data)


@router.delete("/{id}")
def eliminar(
    id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return propiedad_service.eliminar(db=db, usuario=usuario, propiedad_id=id)