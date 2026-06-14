from pydantic import BaseModel
from typing import Optional
from models.enums import RolUsuario

class UsuarioCreate(BaseModel):
    nombre: str
    email: str
    password: str
    rol: RolUsuario = RolUsuario.EMPLEADO

class UsuarioOut(BaseModel):
    id: int
    nombre: str
    email: str
    rol: RolUsuario
    activo: bool
    debe_cambiar_password: bool = False
    model_config = {"from_attributes": True}

class UsuarioUpdate(BaseModel):
    nombre: Optional[str] = None
    activo: Optional[bool] = None
    rol: Optional[RolUsuario] = None
    password: Optional[str] = None

class CambiarPasswordPropia(BaseModel):
    password_actual: str
    password_nuevo: str
