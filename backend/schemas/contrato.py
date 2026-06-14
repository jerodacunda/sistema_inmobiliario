from pydantic import BaseModel, field_validator
from typing import Optional
from datetime import date
from models.enums import FormaPago, IndiceAjuste, EstadoContrato, TipoServicio
from schemas.propiedad import PropiedadOut
from schemas.propietario import PropietarioOut
from schemas.inquilino import InquilinoOut


# ─── Servicios y Garantes ─────────────────────────────────────────────────────────

class ServicioContratoBase(BaseModel):
    tipo: TipoServicio
    empresa: str
    identificador: str


class ServicioContratoCreate(ServicioContratoBase):
    pass


class ServicioContratoOut(ServicioContratoBase):
    id: int
    model_config = {"from_attributes": True}


class GaranteCreate(BaseModel):
    nombre: str
    apellido: str
    dni: str
    telefono: Optional[str] = None
    email: Optional[str] = None

class GaranteOut(GaranteCreate):
    id: int
    model_config = {"from_attributes": True}


# ─── Contratos ───────────────────────────────────────────────────────────────

class ContratoCreate(BaseModel):
    id_propiedad: int
    id_inquilino: int
    fecha_inicio: date
    duracion_meses: int
    monto_inicial: float
    frecuencia_ajuste_meses: int
    indice_ajuste: IndiceAjuste
    porcentaje_fijo: Optional[float] = None
    notas: Optional[str] = None
    garantes: Optional[list[GaranteCreate]] = []
    servicios: Optional[list[ServicioContratoCreate]] = []
    forma_pago: FormaPago = FormaPago.TRANSFERENCIA
    porcentaje_honorario: float = 5.0
    contrato_anterior_id: Optional[int] = None

    @field_validator("porcentaje_fijo")
    @classmethod
    def validar_porcentaje(cls, v, info):
        if info.data.get("indice_ajuste") == IndiceAjuste.FIJO and v is None:
            raise ValueError("Se requiere porcentaje_fijo cuando el índice es FIJO")
        return v

class ContratoOut(BaseModel):
    id: int
    id_propiedad: int
    id_inquilino: int
    fecha_inicio: date
    fecha_fin: Optional[date] = None
    duracion_meses: int
    monto_inicial: float
    monto_actual: float
    frecuencia_ajuste_meses: int
    ajustes_aplicados: list = []
    indice_ajuste: IndiceAjuste
    porcentaje_fijo: Optional[float]
    estado: EstadoContrato
    notas: Optional[str]
    garantes: list[GaranteOut] = []
    servicios: list[ServicioContratoOut] = []
    proximo_ajuste: Optional[date] = None
    proximo_ajuste_mes: Optional[int] = None
    proximo_ajuste_anio: Optional[int] = None
    proximo_ajuste_aplicado: bool = False
    dias_para_vencimiento: Optional[int] = None
    dias_para_proximo_ajuste: Optional[int] = None
    forma_pago: FormaPago
    porcentaje_honorario: float
    propiedad: PropiedadOut
    inquilino: InquilinoOut
    propietario: Optional[PropietarioOut] = None
    al_dia: bool = True
    pagos_trimestre: dict = {}
    meses_trimestre: list = []
    model_config = {"from_attributes": True}

class ContratoUpdate(BaseModel):
    estado: Optional[EstadoContrato] = None
    monto_actual: Optional[float] = None
    forma_pago: Optional[FormaPago] = None
    indice_ajuste: Optional[IndiceAjuste] = None
    notas: Optional[str] = None
    garantes: Optional[list[GaranteCreate]] = None
    servicios: Optional[list[ServicioContratoCreate]] = None

