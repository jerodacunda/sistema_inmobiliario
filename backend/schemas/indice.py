from pydantic import BaseModel
from typing import Optional

class IndiceMensualOut(BaseModel):
    id: int
    anio: int
    mes: int
    icl: Optional[float] = None
    ipc: Optional[float] = None
    model_config = {"from_attributes": True}

class IndiceMensualCreate(BaseModel):
    anio: int
    mes: int
    icl: Optional[float] = None
    ipc: Optional[float] = None

class IndiceMensualUpdate(BaseModel):
    icl: Optional[float] = None
    ipc: Optional[float] = None

class IndiceEfectivoRequest(BaseModel):
    tipo: str
    frecuencia: int

class IndiceEfectivoResponse(BaseModel):
    tipo: str
    frecuencia: int
    indice: float
    meses_utilizados: list[str]