from pydantic import BaseModel
from typing import Optional
from datetime import date


class MesUtilizado(BaseModel):
    anio: int
    mes: int
    valor: float

class AjusteCreate(BaseModel):
    id_contrato: int
    fecha: date
    porcentaje_aplicado: float
    notas: Optional[str] = None
    meses_utilizados: Optional[list[MesUtilizado]] = None

class AjusteOut(BaseModel):
    id: int
    id_contrato: int
    fecha: date
    fecha_aplicacion: date
    monto_anterior: float
    monto_nuevo: float
    porcentaje_aplicado: float
    notas: Optional[str]
    meses_utilizados: Optional[list[MesUtilizado]] = None
    model_config = {"from_attributes": True}

