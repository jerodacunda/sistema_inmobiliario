from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from models.usuario import Usuario
from models.database import get_db
from schemas.contrato import ContratoCreate, ContratoOut, ContratoUpdate
from schemas.ajuste import AjusteCreate, AjusteOut
from schemas.pago import PagoMensualOut, PagoMensualUpdate
from auth import get_current_user
from services import contrato_service, dashboard_service, pago_service, ajuste_service

router = APIRouter(prefix="/api/contratos", tags=["contratos"])



# ─── Dashboard ──────────────────────────────────────────────────────────────

@router.get("/dashboard", response_model=dict)
def dashboard(
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return dashboard_service.dashboard(db=db)


@router.get("/impagos")
def impagos_mes(
    anio: int,
    mes: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return dashboard_service.impagos_mes(db=db, anio=anio, mes=mes)



# ─── Ajustes mensuales ─────────────────────────────────────────────────────────────────

@router.get("/ajuste-mensual/{anio}/{mes}")
def contratos_que_ajustan(
    anio: int,
    mes: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return ajuste_service.contratos_que_ajustan(
        db=db,
        anio=anio,
        mes=mes
    )


@router.post("/ajuste-mensual/{anio}/{mes}/aplicar")
def aplicar_ajustes_mensuales_endpoint(
    anio: int,
    mes: int,
    body: dict,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    return ajuste_service.aplicar_ajustes_mensuales(
        db=db,
        usuario=usuario,
        anio=anio,
        mes=mes,
        ids=body.get("ids", []),
    )


# ─── Contratos ─────────────────────────────────────────────────────────────

@router.get("", response_model=List[ContratoOut])
def listar(
    buscar: Optional[str] = Query(None, description="Nombre de inquilino, propietario o dirección"),
    solo_activos: bool = Query(False),
    proximo_ajuste_dias: Optional[int] = Query(None),
    proximo_vencimiento_dias: Optional[int] = Query(None),
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
):
    return contrato_service.listar(
        db=db,
        buscar=buscar,
        solo_activos=solo_activos,
        proximo_ajuste_dias=proximo_ajuste_dias,
        proximo_vencimiento_dias=proximo_vencimiento_dias,
    )


@router.post("", response_model=ContratoOut)
def crear(
    data: ContratoCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return contrato_service.crear(db=db, usuario=usuario, data=data)


@router.get("/{id}", response_model=ContratoOut)
def obtener(
    id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return contrato_service.obtener(db=db, contrato_id=id)


@router.patch("/{id}", response_model=ContratoOut)
def actualizar(
    id: int,
    data: ContratoUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return contrato_service.actualizar(db=db, usuario=usuario, contrato_id=id, data=data)


@router.delete("/{id}")
def eliminar_contrato(
    id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return contrato_service.eliminar(db=db, usuario=usuario, contrato_id=id)



# ─── Pagos ─────────────────────────────────────────────────────────────────

@router.get("/{id}/pagos", response_model=List[PagoMensualOut])
def listar_pagos(
    id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return pago_service.listar_pagos(db=db, contrato_id=id)


@router.patch("/{id}/pagos/{pago_id}", response_model=PagoMensualOut)
def actualizar_pago(
    id: int,
    pago_id: int,
    data: PagoMensualUpdate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return pago_service.actualizar_pago(
        db=db,
        usuario=usuario,
        contrato_id=id,
        pago_id=pago_id,
        data=data,
    )

# ─── Ajustes ─────────────────────────────────────────────────────────────────

@router.get("/{id}/indice-ajuste")
def obtener_indice_ajuste(
    id: int,
    mes: Optional[int] = None,
    anio: Optional[int] = None,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user)
):
    return ajuste_service.obtener_indice_ajuste(db=db, contrato_id=id, mes=mes, anio=anio)


@router.post("/{id}/ajustes", response_model=AjusteOut)
def registrar_ajuste(
    id: int,
    data: AjusteCreate,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user)
):
    return ajuste_service.registrar_ajuste(
        db=db,
        usuario=usuario,
        contrato_id=id,
        data=data,
    )


@router.get("/{id}/ajustes",response_model=List[AjusteOut])
def historial_ajustes(
    id: int,
    db: Session = Depends(get_db),
    _: Usuario = Depends(get_current_user),
):
    return ajuste_service.historial_ajustes(
        db=db,
        contrato_id=id,
    )


@router.delete("/{id}/ajustes/{ajuste_id}")
def deshacer_ajuste(
    id: int,
    ajuste_id: int,
    db: Session = Depends(get_db),
    usuario: Usuario = Depends(get_current_user),
):
    return ajuste_service.deshacer_ajuste(
        db=db,
        usuario=usuario,
        contrato_id=id,
        ajuste_id=ajuste_id,
    )
