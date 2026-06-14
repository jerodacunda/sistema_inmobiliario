from pydantic import BaseModel
from typing import Optional

class PropietarioCreate(BaseModel):
    nombre: str
    apellido: str
    dni: str
    cuit: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None

class PropietarioOut(PropietarioCreate):
    id: int
    model_config = {"from_attributes": True}

class PropietarioUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None