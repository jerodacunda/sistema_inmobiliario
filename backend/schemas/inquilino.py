from pydantic import BaseModel
from typing import Optional

class InquilinoCreate(BaseModel):
    nombre: str
    apellido: str
    dni: str
    cuit: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None

class InquilinoOut(InquilinoCreate):
    id: int
    model_config = {"from_attributes": True}

class InquilinoUpdate(BaseModel):
    nombre: Optional[str] = None
    apellido: Optional[str] = None
    telefono: Optional[str] = None
    email: Optional[str] = None