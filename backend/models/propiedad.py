from sqlalchemy import (
    Column, Enum, ForeignKey, Integer, String, 
)
from sqlalchemy.orm import relationship
from models.base import Base
from models.enums import EstadoPropiedad


class Propiedad(Base):
    __tablename__ = "propiedades"

    id = Column(Integer, primary_key=True, index=True)
    id_propietario = Column(Integer, ForeignKey("propietarios.id"), nullable=False)

    # Dirección normalizada
    calle = Column(String, nullable=False)
    numero = Column(String, nullable=False)
    departamento = Column(String, nullable=True)
    localidad = Column(String, nullable=False)

    tipo = Column(String, nullable=False)  # ej: "Departamento", "Casa", "Local"
    ambientes = Column(Integer)
    descripcion = Column(String)
    estado = Column(Enum(EstadoPropiedad), default=EstadoPropiedad.DISPONIBLE, nullable=False)

    propietario = relationship("Propietario", back_populates="propiedades")
    contratos = relationship("Contrato", back_populates="propiedad")

    @property
    def direccion_completa(self):
        base = f"{self.calle} {self.numero}"
        if self.departamento:
            base += f" Dto. {self.departamento}"
        return f"{base}, {self.localidad}"
