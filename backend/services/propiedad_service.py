from dateutil.relativedelta import relativedelta
from fastapi import HTTPException
from sqlalchemy.orm import joinedload
from logger import logger
from models.contrato import Contrato
from models.enums import EstadoContrato, EstadoPropiedad
from models.propiedad import Propiedad
from models.propietario import Propietario
from utils.search import aplicar_busqueda_tokenizada


def _obtener_info_alquiler(propiedad):

    contrato = next(
        (
            c for c in propiedad.contratos
            if c.estado == EstadoContrato.ACTIVO
        ),
        None
    )

    if not contrato:
        return None

    fecha_fin = (
        contrato.fecha_inicio
        + relativedelta(months=contrato.duracion_meses)
    )

    inquilino = None

    if contrato.inquilino:

        inquilino = (
            f"{contrato.inquilino.apellido}, "
            f"{contrato.inquilino.nombre}"
        )

    return {
        "inquilino": inquilino,
        "vigencia":
            f"{contrato.fecha_inicio.strftime('%d/%m/%Y')} - "
            f"{fecha_fin.strftime('%d/%m/%Y')}"
    }


def listar(
    db,
    buscar=None,
    id_propietario=None,
    filtro_estado=None
):

    q = db.query(
        Propiedad
    ).options(
        joinedload(Propiedad.propietario)
    )

    if id_propietario:
        q = q.filter(
            Propiedad.id_propietario == id_propietario
        )

    if buscar:

        q = q.join(
            Propiedad.propietario
        )

        q = aplicar_busqueda_tokenizada(
            q,
            buscar,
            [
                Propiedad.calle,
                Propiedad.numero,
                Propiedad.departamento,
                Propiedad.localidad,
                Propiedad.tipo,
                Propietario.nombre,
                Propietario.apellido,
            ]
        )

    propiedades = q.order_by(
        Propiedad.localidad,
        Propiedad.calle
    ).all()

    ids_en_contrato = {
        r[0]
        for r in db.query(
            Contrato.id_propiedad
        ).filter(
            Contrato.estado == EstadoContrato.ACTIVO
        ).all()
    }

    resultado = []

    for p in propiedades:

        p.estado_efectivo = (
            "EN_CONTRATO"
            if p.id in ids_en_contrato
            else p.estado.value
        )

        if filtro_estado and p.estado_efectivo != filtro_estado:
            continue

        resultado.append(p)

    return resultado


def obtener(db, propiedad_id):

    obj = db.query(
        Propiedad
    ).options(
        joinedload(Propiedad.propietario),
        joinedload(
            Propiedad.contratos
        ).joinedload(
            Contrato.inquilino
        )
    ).filter(
        Propiedad.id == propiedad_id
    ).first()

    if not obj:

        raise HTTPException(
            status_code=404,
            detail="Propiedad no encontrada"
        )

    info = _obtener_info_alquiler(obj)

    obj.inquilino_actual = (
        info["inquilino"]
        if info else None
    )

    obj.vigencia_contrato = (
        info["vigencia"]
        if info else None
    )

    obj.estado_efectivo = (
        "EN_CONTRATO"
        if info
        else obj.estado.value
    )

    return obj


def crear(db, usuario, data):

    logger.info(
        f"Usuario id={usuario.id} "
        f"intento crear propiedad "
        f"direccion='{data.calle} {data.numero}'"
    )

    propietario = db.query(
        Propietario
    ).filter(
        Propietario.id == data.id_propietario
    ).first()

    if not propietario:

        raise HTTPException(
            status_code=404,
            detail="Propietario no encontrado"
        )

    obj = Propiedad(
        **data.model_dump()
    )

    db.add(obj)
    db.commit()
    db.refresh(obj)

    logger.info(
        f"Usuario id={usuario.id} "
        f"propiedad creada id={obj.id}"
    )

    return db.query(
        Propiedad
    ).options(
        joinedload(Propiedad.propietario)
    ).filter(
        Propiedad.id == obj.id
    ).first()


def actualizar(
    db,
    usuario,
    propiedad_id,
    data
):

    obj = db.query(
        Propiedad
    ).filter(
        Propiedad.id == propiedad_id
    ).first()

    if not obj:

        raise HTTPException(
            status_code=404,
            detail="Propiedad no encontrada"
        )

    cambios = data.model_dump(
        exclude_none=True
    )

    estado_actual = obj.estado
    estado_nuevo = cambios.get("estado")

    if estado_nuevo is not None:

        transiciones_validas = {
            EstadoPropiedad.DISPONIBLE: {
                EstadoPropiedad.EN_VENTA
            },
            EstadoPropiedad.EN_VENTA: {
                EstadoPropiedad.DISPONIBLE
            },
        }

        if estado_nuevo != estado_actual:

            permitidos = transiciones_validas.get(
                estado_actual,
                set()
            )

            if estado_nuevo not in permitidos:

                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"No se puede cambiar una propiedad "
                        f"de {estado_actual.value} "
                        f"a {estado_nuevo.value}"
                    )
                )

    for field, value in cambios.items():
        setattr(obj, field, value)

    db.commit()
    db.refresh(obj)

    logger.info(
        f"Usuario id={usuario.id} "
        f"propiedad actualizada id={propiedad_id}"
    )

    return db.query(
        Propiedad
    ).options(
        joinedload(Propiedad.propietario)
    ).filter(
        Propiedad.id == propiedad_id
    ).first()


def eliminar(
    db,
    usuario,
    propiedad_id
):

    obj = db.query(
        Propiedad
    ).filter(
        Propiedad.id == propiedad_id
    ).first()

    if not obj:

        raise HTTPException(
            status_code=404,
            detail="Propiedad no encontrada"
        )

    if obj.contratos:

        raise HTTPException(
            status_code=400,
            detail="No se puede eliminar: la propiedad tiene alquileres asociados"
        )

    db.delete(obj)
    db.commit()

    logger.info(
        f"Usuario id={usuario.id} "
        f"propiedad eliminada id={propiedad_id}"
    )

    return {
        "ok": True
    }