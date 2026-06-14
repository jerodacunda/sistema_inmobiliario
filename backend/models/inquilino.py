from sqlalchemy import (
    Column, Integer, String
)
from sqlalchemy.orm import relationship
from models.base import Base

class Inquilino(Base):
    __tablename__ = "inquilinos"

    id = Column(Integer, primary_key=True, index=True)
    nombre = Column(String, nullable=False)
    apellido = Column(String, nullable=False)
    dni = Column(String, unique=True, nullable=False)
    cuit = Column(String, nullable=True)
    telefono = Column(String)
    email = Column(String)

    contratos = relationship("Contrato", back_populates="inquilino")