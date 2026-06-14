from datetime import date
from fastapi import HTTPException
from sqlalchemy.orm import joinedload
from sqlalchemy import desc
from models.indice import IndiceMensual
from logger import logger
from models.contrato import AjusteContrato, Contrato
from models.enums import EstadoContrato


def listar(db):
    return (
        db.query(IndiceMensual)
        .order_by(
            desc(IndiceMensual.anio),
            desc(IndiceMensual.mes)
        )
        .limit(24)
        .all()
    )


def vigente(db):
    hoy = date.today()

    return db.query(
        IndiceMensual
    ).filter(
        IndiceMensual.anio == hoy.year,
        IndiceMensual.mes == hoy.month,
    ).first()


def por_mes(db, anio, mes):
    return db.query(
        IndiceMensual
    ).filter(
        IndiceMensual.anio == anio,
        IndiceMensual.mes == mes,
    ).first()


def indice_efectivo(
    db,
    anio,
    mes,
    tipo,
    frecuencia
):
    resultado = calcular_indice_efectivo(
        db=db,
        anio=anio,
        mes=mes,
        tipo=tipo.upper(),
        frecuencia=frecuencia,
    )

    return {
        "anio": anio,
        "mes": mes,
        "tipo": tipo.upper(),
        "frecuencia": frecuencia,
        "indice": resultado["indice"],
        "meses": resultado["meses"],
    }


def indices_efectivos(
    db,
    anio,
    mes,
    items
):
    resultado = []

    for item in items:

        calculo = calcular_indice_efectivo(
            db=db,
            anio=anio,
            mes=mes,
            tipo=item.tipo.upper(),
            frecuencia=item.frecuencia,
        )

        resultado.append({
            "tipo": item.tipo.upper(),
            "frecuencia": item.frecuencia,
            "indice": calculo["indice"],
            "meses_utilizados": calculo["meses"],
        })

    return resultado


def calcular_indice_efectivo(
    db,
    anio,
    mes,
    tipo,
    frecuencia
):
    factor = 1
    meses_utilizados = []

    cursor_anio = anio
    cursor_mes = mes - 2

    while cursor_mes <= 0:
        cursor_mes += 12
        cursor_anio -= 1

    for _ in range(frecuencia):

        indice = db.query(
            IndiceMensual
        ).filter(
            IndiceMensual.anio == cursor_anio,
            IndiceMensual.mes == cursor_mes,
        ).first()

        if not indice:
            raise HTTPException(
                status_code=400,
                detail=f"Falta índice para {cursor_mes:02d}/{cursor_anio}"
            )

        valor = indice.ipc if tipo == "IPC" else indice.icl

        if valor is None:
            raise HTTPException(
                status_code=400,
                detail=f"No hay valor {tipo} para {cursor_mes:02d}/{cursor_anio}"
            )

        meses_utilizados.append({
            "anio": cursor_anio,
            "mes": cursor_mes,
            "valor": valor
        })

        factor *= (1 + valor / 100)

        cursor_mes -= 1

        if cursor_mes == 0:
            cursor_mes = 12
            cursor_anio -= 1

    return {
        "indice": round((factor - 1) * 100, 2),
        "meses": meses_utilizados
    }


def crear(
    db,
    usuario,
    data
):
    logger.info(
        f"Usuario id={usuario.id} intenta crear/completar índice "
        f"{data.mes:02d}/{data.anio}"
    )

    existente = db.query(
        IndiceMensual
    ).filter(
        IndiceMensual.anio == data.anio,
        IndiceMensual.mes == data.mes,
    ).first()

    if existente:

        logger.info(
            f"Usuario id={usuario.id} encontró índice existente "
            f"id={existente.id}"
        )

        if data.icl is not None and existente.icl is not None:

            logger.warning(
                f"Usuario id={usuario.id} intentó duplicar ICL "
                f"{data.mes:02d}/{data.anio}"
            )

            raise HTTPException(
                status_code=400,
                detail=(
                    f"El ICL para "
                    f"{data.mes:02d}/{data.anio} "
                    f"ya existe. Editalo desde la tabla."
                )
            )

        if data.ipc is not None and existente.ipc is not None:

            logger.warning(
                f"Usuario id={usuario.id} intentó duplicar IPC "
                f"{data.mes:02d}/{data.anio}"
            )

            raise HTTPException(
                status_code=400,
                detail=(
                    f"El IPC para "
                    f"{data.mes:02d}/{data.anio} "
                    f"ya existe. Editalo desde la tabla."
                )
            )

        if data.icl is not None:

            logger.info(
                f"Usuario id={usuario.id} completa ICL "
                f"{data.mes:02d}/{data.anio} valor={data.icl}"
            )

            existente.icl = data.icl

        if data.ipc is not None:

            logger.info(
                f"Usuario id={usuario.id} completa IPC "
                f"{data.mes:02d}/{data.anio} valor={data.ipc}"
            )

            existente.ipc = data.ipc

        db.commit()
        db.refresh(existente)

        logger.info(
            f"Usuario id={usuario.id} actualizó índice existente "
            f"id={existente.id}"
        )

        return existente

    nuevo = IndiceMensual(
        **data.model_dump()
    )

    db.add(nuevo)

    db.commit()

    db.refresh(nuevo)

    logger.info(
        f"Usuario id={usuario.id} creó índice "
        f"id={nuevo.id} "
        f"periodo={nuevo.mes:02d}/{nuevo.anio}"
    )

    return nuevo


def editar(
    db,
    usuario,
    indice_id,
    data
):
    logger.info(
        f"Usuario id={usuario.id} intenta editar índice "
        f"id={indice_id}"
    )

    indice = db.query(
        IndiceMensual
    ).filter(
        IndiceMensual.id == indice_id
    ).first()

    if not indice:

        logger.warning(
            f"Usuario id={usuario.id} intentó editar índice "
            f"inexistente id={indice_id}"
        )

        raise HTTPException(
            status_code=404,
            detail="Índice no encontrado"
        )

    fecha_indice = date(
        indice.anio,
        indice.mes,
        1
    )

    payload = data.model_dump(
        exclude_unset=True
    )

    tipo_editado = None
    nuevo_valor = None

    if "icl" in payload:

        tipo_editado = "ICL"
        nuevo_valor = payload["icl"]

    elif "ipc" in payload:

        tipo_editado = "IPC"
        nuevo_valor = payload["ipc"]

    if tipo_editado is None:

        logger.warning(
            f"Usuario id={usuario.id} envió patch vacío "
            f"indice={indice_id}"
        )

        raise HTTPException(
            status_code=400,
            detail="No se enviaron campos para editar"
        )

    logger.info(
        f"Usuario id={usuario.id} editando "
        f"{tipo_editado} indice={indice_id} "
        f"periodo={indice.mes:02d}/{indice.anio}"
    )

    ajustes = (
        db.query(
            AjusteContrato,
            Contrato
        )
        .join(
            Contrato,
            Contrato.id == AjusteContrato.id_contrato
        )
        .filter(
            Contrato.estado == EstadoContrato.ACTIVO
        )
        .all()
    )

    ajuste_que_lo_uso = None

    for ajuste, contrato in ajustes:

        if contrato.indice_ajuste.value != tipo_editado:
            continue

        frecuencia = contrato.frecuencia_ajuste_meses
        fecha_ajuste = ajuste.fecha

        for offset in range(
            2,
            frecuencia + 2
        ):

            total_meses = (
                fecha_ajuste.year * 12
                + (fecha_ajuste.month - 1)
                - offset
            )

            anio_usado = total_meses // 12
            mes_usado = (total_meses % 12) + 1

            fecha_usada = date(
                anio_usado,
                mes_usado,
                1
            )

            if fecha_usada == fecha_indice:

                ajuste_que_lo_uso = ajuste

                break

        if ajuste_que_lo_uso:
            break

    if ajuste_que_lo_uso:

        contrato = (
            db.query(
                Contrato
            )
            .filter(
                Contrato.id == ajuste_que_lo_uso.id_contrato
            )
            .options(
                joinedload(
                    Contrato.propiedad
                )
            )
            .first()
        )

        logger.warning(
            f"Usuario id={usuario.id} bloqueado editando "
            f"{tipo_editado} "
            f"periodo={indice.mes:02d}/{indice.anio}"
        )

        raise HTTPException(
            status_code=400,
            detail=(
                "No se puede modificar: "
                "el índice ya fue usado en una actualización de "
                f"{contrato.propiedad.direccion_completa if contrato else 'un alquiler'}."
            )
        )

    if tipo_editado == "ICL":

        indice.icl = nuevo_valor

    else:

        indice.ipc = nuevo_valor

    db.commit()

    db.refresh(indice)

    logger.info(
        f"Usuario id={usuario.id} actualizó índice "
        f"id={indice.id} "
        f"tipo={tipo_editado} "
        f"valor={nuevo_valor}"
    )

    return indice