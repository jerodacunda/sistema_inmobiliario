from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from models.usuario import Usuario
from models.database import get_db
from schemas.inquilino import InquilinoCreate, InquilinoOut, InquilinoUpdate
from auth import get_current_user
from services import inquilino_service

router = APIRouter(prefix="/api/inquilinos", tags=["inquilinos"])


@router.get("", response_model=List[InquilinoOut])
def listar(
    buscar: Optional[str] = Query(None),
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
):
    return inquilino_service.listar(db=db, buscar=buscar)


@router.post("", response_model=InquilinoOut)
def crear(
    data: InquilinoCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return inquilino_service.crear(db=db, usuario=usuario, data=data)


@router.patch("/{id}", response_model=InquilinoOut)
def actualizar(
    id: int,
    data: InquilinoUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return inquilino_service.actualizar(db=db, usuario=usuario, inquilino_id=id, data=data)


@router.delete("/{id}")
def eliminar(
    id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return inquilino_service.eliminar(db=db, usuario=usuario, inquilino_id=id)