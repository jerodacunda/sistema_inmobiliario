from pydantic import BaseModel
from typing import Optional
from datetime import date


class PagoMensualOut(BaseModel):
    id: int
    id_contrato: int
    mes: int
    anio: int
    monto_alquiler: float
    monto_editado: bool = False
    monto_honorario: float
    pagado: bool
    fecha_pago: Optional[date]
    observaciones: Optional[str]
    model_config = {"from_attributes": True}

class PagoMensualUpdate(BaseModel):
    pagado: Optional[bool] = None
    fecha_pago: Optional[date] = None
    observaciones: Optional[str] = None
    monto_editado: Optional[bool] = None
    monto_alquiler: Optional[float] = None
    monto_honorario: Optional[float] = None