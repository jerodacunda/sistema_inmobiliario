from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Optional
from auth import get_current_user, require_admin
from models.database import get_db
from models.usuario import Usuario
from schemas.indice import IndiceMensualOut, IndiceEfectivoRequest, IndiceMensualCreate, IndiceMensualUpdate
from services import indice_service

router = APIRouter(
    prefix="/api/indices",
    tags=["indices"]
)


@router.get("", response_model=List[IndiceMensualOut])
def listar(
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return indice_service.listar(db=db)


@router.get("/vigente", response_model=Optional[IndiceMensualOut])
def vigente(
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return indice_service.vigente(db=db)


@router.get("/mes", response_model=Optional[IndiceMensualOut])
def por_mes(
    anio: int,
    mes: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return indice_service.por_mes(db=db, anio=anio, mes=mes)


@router.get("/efectivo")
def indice_efectivo(
    anio: int,
    mes: int,
    tipo: str,
    frecuencia: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return indice_service.indice_efectivo(db=db, anio=anio, mes=mes, tipo=tipo, frecuencia=frecuencia)


@router.post("/efectivos-mes")
def indices_efectivos(
    anio: int,
    mes: int,
    items: list[IndiceEfectivoRequest],
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return indice_service.indices_efectivos(db=db, anio=anio, mes=mes, items=items)


@router.post("", response_model=IndiceMensualOut)
def crear(
    data: IndiceMensualCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_admin),
):
    return indice_service.crear(db=db, usuario=usuario, data=data)


@router.patch("/{indice_id}", response_model=IndiceMensualOut)
def editar(
    indice_id: int,
    data: IndiceMensualUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(require_admin),
):
    return indice_service.editar(db=db, usuario=usuario, indice_id=indice_id, data=data)