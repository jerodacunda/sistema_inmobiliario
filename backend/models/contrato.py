from sqlalchemy import (
    JSON, Column, Integer, String, Float, Date, Enum, ForeignKey, Boolean
)
from sqlalchemy.orm import relationship
from datetime import date
from dateutil.relativedelta import relativedelta
from models.base import Base
from models.enums import IndiceAjuste, EstadoContrato, FormaPago, TipoServicio


class Contrato(Base):
    __tablename__ = "contratos"

    id = Column(Integer, primary_key=True, index=True)
    id_propiedad = Column(Integer, ForeignKey("propiedades.id"), nullable=False)
    id_inquilino = Column(Integer, ForeignKey("inquilinos.id"), nullable=False)

    fecha_inicio = Column(Date, nullable=False)
    duracion_meses = Column(Integer, nullable=False)  # fecha_fin = fecha_inicio + duracion

    monto_inicial = Column(Float, nullable=False)
    monto_actual = Column(Float, nullable=False)
    frecuencia_ajuste_meses = Column(Integer, nullable=False)  # cada cuántos meses se ajusta
    indice_ajuste = Column(Enum(IndiceAjuste), nullable=False)
    porcentaje_fijo = Column(Float, nullable=True)  # solo si indice = FIJO

    estado = Column(Enum(EstadoContrato), default=EstadoContrato.ACTIVO, nullable=False)
    notas = Column(String, nullable=True)

    forma_pago = Column(Enum(FormaPago), nullable=False, default=FormaPago.TRANSFERENCIA)
    porcentaje_honorario = Column(Float, nullable=False, default=10.0)

    propiedad = relationship("Propiedad", back_populates="contratos")
    inquilino = relationship("Inquilino", back_populates="contratos")
    ajustes = relationship("AjusteContrato", back_populates="contrato", order_by="AjusteContrato.fecha")
    pagos = relationship("PagoMensual", back_populates="contrato", order_by="PagoMensual.anio, PagoMensual.mes")
    garantes = relationship("GaranteContrato", back_populates="contrato", cascade="all, delete-orphan")
    servicios = relationship("ServicioContrato", back_populates="contrato", cascade="all, delete-orphan")

class ServicioContrato(Base):
    __tablename__ = "servicios_contrato"

    id = Column(Integer, primary_key=True, index=True)
    id_contrato = Column(Integer, ForeignKey("contratos.id", ondelete="CASCADE"), nullable=False)
    tipo = Column(Enum(TipoServicio), nullable=False)
    empresa = Column(String, nullable=False)
    identificador = Column(String, nullable=False)

    contrato = relationship("Contrato", back_populates="servicios")    

class GaranteContrato(Base):
    __tablename__ = "garantes_contrato"

    id = Column(Integer, primary_key=True, index=True)

    id_contrato = Column(
        Integer,
        ForeignKey("contratos.id"),
        nullable=False
    )

    nombre = Column(String, nullable=False)
    apellido = Column(String, nullable=False)
    dni = Column(String, nullable=False)

    telefono = Column(String, nullable=True)
    email = Column(String, nullable=True)

    contrato = relationship(
        "Contrato",
        back_populates="garantes"
    )



class PagoMensual(Base):
    __tablename__ = "pagos_mensuales"

    id = Column(Integer, primary_key=True, index=True)
    id_contrato = Column(Integer, ForeignKey("contratos.id"), nullable=False)
    mes = Column(Integer, nullable=False)   # 1 = primer mes del contrato
    anio = Column(Integer, nullable=False)  # año calendario
    monto_alquiler = Column(Float, nullable=False)
    monto_editado = Column(Boolean, default=False, nullable=False)
    monto_honorario = Column(Float, nullable=False)
    pagado = Column(Boolean, default=False, nullable=False)
    fecha_pago = Column(Date, nullable=True)
    observaciones = Column(String, nullable=True)

    contrato = relationship("Contrato", back_populates="pagos")


    @property
    def fecha_fin(self):
        return self.fecha_inicio + relativedelta(months=self.duracion_meses)

    @property
    def proximo_ajuste(self):
        """Calcula la fecha del próximo ajuste pendiente."""
        hoy = date.today()
        fecha = self.fecha_inicio + relativedelta(months=self.frecuencia_ajuste_meses)
        while fecha <= hoy:
            fecha += relativedelta(months=self.frecuencia_ajuste_meses)
            if fecha >= self.fecha_fin:
                return None
        if fecha >= self.fecha_fin:
            return None
        return fecha

    @property
    def dias_para_vencimiento(self):
        return (self.fecha_fin - date.today()).days

    @property
    def dias_para_proximo_ajuste(self):
        pa = self.proximo_ajuste
        if pa is None:
            return None
        return (pa - date.today()).days
    


class AjusteContrato(Base):
    """Historial de ajustes aplicados a un contrato."""
    __tablename__ = "ajustes_contrato"

    id = Column(Integer, primary_key=True, index=True)
    id_contrato = Column(Integer, ForeignKey("contratos.id"), nullable=False)
    fecha = Column(Date, nullable=False) #Ajuste corresponde a 
    fecha_aplicacion = Column(Date, nullable=True)
    monto_anterior = Column(Float, nullable=False)
    monto_nuevo = Column(Float, nullable=False)
    porcentaje_aplicado = Column(Float, nullable=False)
    meses_utilizados = Column(JSON, nullable=True)
    notas = Column(String, nullable=True)

    contrato = relationship("Contrato", back_populates="ajustes")
