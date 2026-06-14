from sqlalchemy import (
    Column, Integer, Float,
)
from models.base import Base

class IndiceMensual(Base):
    __tablename__ = "indices_mensuales"

    id   = Column(Integer, primary_key=True, index=True)
    anio = Column(Integer, nullable=False)
    mes  = Column(Integer, nullable=False)  # 1-12
    icl  = Column(Float, nullable=True)
    ipc  = Column(Float, nullable=True)

    __table_args__ = (
        # solo un registro por mes/año
        __import__('sqlalchemy').UniqueConstraint('anio', 'mes', name='uq_indice_mes'),
    )