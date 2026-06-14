import enum

class EstadoPropiedad(str, enum.Enum):
    DISPONIBLE = "DISPONIBLE"
    EN_VENTA   = "EN_VENTA"


class IndiceAjuste(str, enum.Enum):
    ICL = "ICL"
    IPC = "IPC"
    FIJO = "FIJO"


class EstadoContrato(str, enum.Enum):
    ACTIVO = "ACTIVO"
    FINALIZADO = "FINALIZADO"
    RESCINDIDO = "RESCINDIDO"


class RolUsuario(str, enum.Enum):
    ADMIN = "ADMIN"
    EMPLEADO = "EMPLEADO"


class FormaPago(str, enum.Enum):
    TRANSFERENCIA = "TRANSFERENCIA"
    EFECTIVO = "EFECTIVO"


class TipoServicio(str, enum.Enum):
    LUZ = "LUZ"
    GAS = "GAS"
    MUNICIPALIDAD = "MUNICIPALIDAD"