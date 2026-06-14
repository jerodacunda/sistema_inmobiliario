from datetime import date
from dateutil.relativedelta import relativedelta
from fastapi import HTTPException
from sqlalchemy.orm import Session

from models.contrato import AjusteContrato, Contrato, GaranteContrato, ServicioContrato, PagoMensual
from models.enums import EstadoContrato
from models.inquilino import Inquilino
from models.propiedad import Propiedad
from models.usuario import Usuario
from schemas.contrato import ContratoUpdate

from services.helpers.contrato_mapper import contrato_to_dict
from services.helpers.contrato_queries import LOAD_OPTS
from logger import logger
from utils.search import aplicar_busqueda_tokenizada


def obtener(
    db: Session,
    contrato_id: int,
):
    return _get_contrato(contrato_id, db)

def listar(
    db,
    buscar,
    solo_activos,
    proximo_ajuste_dias,
    proximo_vencimiento_dias,
):
    q = db.query(
        Contrato
    ).options(
        *LOAD_OPTS
    )

    if solo_activos:

        q = q.filter(
            Contrato.estado == EstadoContrato.ACTIVO
        )

    if buscar:

        q = (
            q.join(
                Contrato.inquilino
            )
            .join(
                Contrato.propiedad
            )
        )

        q = aplicar_busqueda_tokenizada(
            q,
            buscar,
            [
                Inquilino.nombre,
                Inquilino.apellido,
                Inquilino.dni,

                Propiedad.calle,
                Propiedad.numero,
                Propiedad.departamento,
                Propiedad.localidad,
                Propiedad.tipo,
            ]
        )

    contratos = q.all()

    resultado = []

    for c in contratos:

        d = contrato_to_dict(
            c,
            db
        )

        if (
            d["proximo_ajuste_mes"]
            and
            d["proximo_ajuste_anio"]
        ):

            ya = db.query(
                AjusteContrato
            ).filter(
                AjusteContrato.id_contrato == c.id,

                AjusteContrato.fecha == date(
                    d["proximo_ajuste_anio"],
                    d["proximo_ajuste_mes"],
                    1
                )
            ).first()

            d["proximo_ajuste_aplicado"] = (
                ya is not None
            )

        else:

            d["proximo_ajuste_aplicado"] = False

        resultado.append(
            d
        )

    if proximo_ajuste_dias is not None:

        resultado = [
            r for r in resultado
            if (
                r["dias_para_proximo_ajuste"] is not None
                and
                0 <= r["dias_para_proximo_ajuste"] <= proximo_ajuste_dias
            )
        ]

    if proximo_vencimiento_dias is not None:

        resultado = [
            r for r in resultado
            if (
                r["dias_para_vencimiento"] is not None
                and
                0 <= r["dias_para_vencimiento"] <= proximo_vencimiento_dias
            )
        ]

    return resultado


def crear(
    db,
    usuario,
    data
):
    logger.info(
        f"Usuario id={usuario.id} "
        f"Crear contrato "
        f"propiedad={data.id_propiedad} "
        f"inquilino={data.id_inquilino}"
    )

    try:

        propiedad = db.query(
            Propiedad
        ).filter(
            Propiedad.id == data.id_propiedad
        ).first()

        if not propiedad:

            logger.warning(
                f"Usuario id={usuario.id} "
                f"Propiedad inexistente "
                f"id={data.id_propiedad}"
            )

            raise HTTPException(
                404,
                "Propiedad no encontrada"
            )

        inquilino = db.query(
            Inquilino
        ).filter(
            Inquilino.id == data.id_inquilino
        ).first()

        if not inquilino:

            logger.warning(
                f"Usuario id={usuario.id} "
                f"Inquilino inexistente "
                f"id={data.id_inquilino}"
            )

            raise HTTPException(
                404,
                "Inquilino no encontrado"
            )

        activo = db.query(
            Contrato
        ).filter(
            Contrato.id_propiedad == data.id_propiedad,

            Contrato.estado == EstadoContrato.ACTIVO
        ).first()

        if activo:

            renovacion_valida = (

                data.contrato_anterior_id
                is not None

                and

                activo.id
                ==
                data.contrato_anterior_id
            )

            if not renovacion_valida:

                logger.warning(
                    f"Usuario id={usuario.id} "
                    f"Propiedad ocupada "
                    f"contrato_activo={activo.id}"
                )

                raise HTTPException(
                    status_code=400,
                    detail=(
                        "La propiedad ya tiene "
                        "un contrato activo"
                    )
                )

        payload = data.model_dump(
            exclude={
                "servicios",
                "garantes",
                "contrato_anterior_id"
            }
        )

        contrato = Contrato(
            **payload,
            monto_actual=data.monto_inicial
        )

        db.add(
            contrato
        )

        db.flush()

        _crear_servicios(
            db,
            contrato.id,
            data.servicios
        )

        _crear_garantes(
            db,
            contrato.id,
            data.garantes
        )

        _crear_pagos(
            db,
            contrato,
            data
        )

        db.commit()

        logger.info(
            f"Usuario id={usuario.id} "
            f"Contrato creado "
            f"id={contrato.id}"
        )

        return _get_contrato(
            contrato.id,
            db
        )

    except HTTPException:

        db.rollback()

        raise

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id} "
            f"Error creando contrato "
            f"propiedad={data.id_propiedad}"
        )

        raise


def actualizar(
    db: Session,
    usuario: Usuario,
    contrato_id: int,
    data: ContratoUpdate,
):
    logger.info(
        f"Usuario id={usuario.id}"
        f"Intento actualizar contrato id={contrato_id}"
    )

    contrato = db.query(Contrato).filter(
        Contrato.id == contrato_id
    ).first()

    if not contrato:

        logger.warning(
            f"Usuario id={usuario.id}"
            f"Actualizar contrato falló: contrato id={contrato_id} inexistente"
        )

        raise HTTPException(
            status_code=404,
            detail="Alquiler no encontrado"
        )

    try:

        payload = data.model_dump(
            exclude_none=True,
            exclude={
                "servicios",
                "garantes"
            }
        )

        logger.info(
            f"Usuario id={usuario.id}"
            f"Actualizando contrato id={contrato_id} "
            f"campos={list(payload.keys())}"
        )

        if (
            data.indice_ajuste is not None
            and len(contrato.ajustes) > 0
            and data.indice_ajuste != contrato.indice_ajuste
        ):

            logger.warning(
                f"Usuario id={usuario.id}"
                f"Contrato id={contrato_id}: intento cambiar índice "
                f"{contrato.indice_ajuste} -> {data.indice_ajuste} "
                f"con ajustes existentes"
            )

            raise HTTPException(
                status_code=400,
                detail="El alquiler ya tiene actualizaciones aplicadas con este índice"
            )

        for field, value in payload.items():
            setattr(contrato, field, value)

        # -------- servicios --------

        if data.servicios is not None:

            logger.info(
                f"Usuario id={usuario.id}"
                f"Contrato id={contrato_id}: reemplazando "
                f"{len(contrato.servicios)} servicios "
                f"por {len(data.servicios)}"
            )

            contrato.servicios.clear()

            for s in data.servicios:

                contrato.servicios.append(
                    ServicioContrato(
                        tipo=s.tipo,
                        empresa=s.empresa,
                        identificador=s.identificador,
                    )
                )

        # -------- garantes --------

        if data.garantes is not None:

            logger.info(
                f"Usuario id={usuario.id}"
                f"Contrato id={contrato_id}: reemplazando "
                f"{len(contrato.garantes)} garantes "
                f"por {len(data.garantes)}"
            )

            contrato.garantes.clear()

            for g in data.garantes:

                contrato.garantes.append(
                    GaranteContrato(
                        nombre=g.nombre,
                        apellido=g.apellido,
                        dni=g.dni,
                        telefono=g.telefono,
                        email=g.email,
                    )
                )

        db.commit()

        logger.info(
            f"Usuario id={usuario.id}"
            f"Contrato actualizado correctamente id={contrato_id}"
        )

        return _get_contrato(contrato_id, db)

    except HTTPException:
        db.rollback()
        raise

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id}"
            f"Error inesperado actualizando contrato id={contrato_id}"
        )

        raise


def eliminar(
    db: Session,
    usuario: Usuario,
    contrato_id: int,
):
    logger.info(
        f"Usuario id={usuario.id}"
        f"Intento eliminar contrato id={contrato_id}"
    )

    contrato = db.query(Contrato).filter(
        Contrato.id == contrato_id
    ).first()

    if not contrato:

        logger.warning(
            f"Usuario id={usuario.id}"
            f"Eliminar contrato falló: contrato id={contrato_id} inexistente"
        )

        raise HTTPException(
            status_code=404,
            detail="Alquiler no encontrado"
        )

    if contrato.estado != EstadoContrato.RESCINDIDO:

        logger.warning(
            f"Usuario id={usuario.id}"
            f"Eliminar contrato bloqueado id={contrato_id} "
            f"estado={contrato.estado}"
        )

        raise HTTPException(
            status_code=400,
            detail="Solo se pueden eliminar contratos de alquiler rescindidos"
        )

    try:

        pagos_eliminados = db.query(PagoMensual).filter(
            PagoMensual.id_contrato == contrato_id
        ).delete()

        ajustes_eliminados = db.query(AjusteContrato).filter(
            AjusteContrato.id_contrato == contrato_id
        ).delete()

        db.delete(contrato)

        db.commit()

        logger.info(
            f"Usuario id={usuario.id}"
            f"Contrato eliminado id={contrato_id} "
            f"pagos={pagos_eliminados} "
            f"ajustes={ajustes_eliminados}"
        )

        return {"ok": True}

    except Exception:

        db.rollback()

        logger.exception(
            f"Usuario id={usuario.id}"
            f"Error eliminando contrato id={contrato_id}"
        )

        raise



def _get_contrato(id: int, db: Session) -> Contrato:
    obj = db.query(Contrato).options(*LOAD_OPTS).filter(Contrato.id == id).first()
    if not obj:
        raise HTTPException(status_code=404, detail="Alquiler no encontrado")
    return contrato_to_dict(obj, db)

def _crear_servicios(
    db,
    contrato_id,
    servicios
):
    for s in (servicios or []):

        db.add(
            ServicioContrato(
                id_contrato=contrato_id,
                tipo=s.tipo,
                empresa=s.empresa,
                identificador=s.identificador,
            )
        )


def _crear_garantes(
    db,
    contrato_id,
    garantes
):
    for g in (garantes or []):

        db.add(
            GaranteContrato(
                id_contrato=contrato_id,
                nombre=g.nombre,
                apellido=g.apellido,
                dni=g.dni,
                telefono=g.telefono,
                email=g.email,
            )
        )


def _crear_pagos(
    db,
    contrato,
    data
):
    for i in range(
        data.duracion_meses
    ):

        fecha_mes = (
            data.fecha_inicio
            + relativedelta(months=i)
        )

        monto_alquiler = data.monto_inicial

        monto_honorario = round(
            monto_alquiler
            * data.porcentaje_honorario
            / 100,
            2
        )

        db.add(
            PagoMensual(
                id_contrato=contrato.id,
                mes=fecha_mes.month,
                anio=fecha_mes.year,
                monto_alquiler=monto_alquiler,
                monto_honorario=monto_honorario,
                pagado=False,
            )
        )