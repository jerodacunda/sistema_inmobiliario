from sqlalchemy import (
    Column, Integer, String, Enum, Boolean
)
from models.base import Base
from models.enums import RolUsuario

class Usuario(Base):
    __tablename__ = "usuarios"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    email = Column(String, unique=True, nullable=False, index=True)
    hashed_password = Column(String, nullable=False)
    rol = Column(Enum(RolUsuario), default=RolUsuario.EMPLEADO, nullable=False)
    activo = Column(Boolean, default=True)
    debe_cambiar_password = Column(Boolean, default=False, nullable=False)