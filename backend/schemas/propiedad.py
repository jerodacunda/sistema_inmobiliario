from pydantic import BaseModel
from typing import Optional
from models.enums import EstadoPropiedad
from schemas.propietario import PropietarioOut

class PropiedadCreate(BaseModel):
    id_propietario: int
    calle: str
    numero: str
    departamento: Optional[str] = None
    localidad: str
    tipo: str
    ambientes: Optional[int] = None
    descripcion: Optional[str] = None
    estado: EstadoPropiedad = EstadoPropiedad.DISPONIBLE

class PropiedadOut(PropiedadCreate):
    id: int
    direccion_completa: str
    estado: EstadoPropiedad
    estado_efectivo: str = 'DISPONIBLE'
    propietario: PropietarioOut
    inquilino_actual: Optional[str] = None
    vigencia_contrato: Optional[str] = None
    model_config = {"from_attributes": True}

class PropiedadUpdate(BaseModel):
    calle: Optional[str] = None
    numero: Optional[str] = None
    departamento: Optional[str] = None
    localidad: Optional[str] = None
    tipo: Optional[str] = None
    ambientes: Optional[int] = None
    descripcion: Optional[str] = None
    estado: Optional[EstadoPropiedad] = None