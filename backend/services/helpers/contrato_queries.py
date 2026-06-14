from sqlalchemy.orm import joinedload

from models.contrato import Contrato
from models.propiedad import Propiedad

LOAD_OPTS = [
    joinedload(
        Contrato.propiedad
    ).joinedload(
        Propiedad.propietario
    ),

    joinedload(
        Contrato.inquilino
    ),

    joinedload(
        Contrato.ajustes
    ),

    joinedload(
        Contrato.garantes
    ),

    joinedload(
        Contrato.servicios
    ),
]