import { cleanCUIT } from "./inputSanitizers"


export function contratoFormConfirm({
  data,
  item,
}) {
  const confirmaciones = []

  const estadoCambia =
    data.estado !== item.estado &&
    (data.estado === 'FINALIZADO' || data.estado === 'RESCINDIDO')

  const formaPagoCambia =
    data.forma_pago !== item.forma_pago

  const indiceCambia =
    data.indice_ajuste !== item.indice_ajuste

  const garantesCambian =
    JSON.stringify(data.garantes || []) !== JSON.stringify(item.garantes || [])

  const serviciosCambian =
    JSON.stringify(data.servicios || []) !== JSON.stringify(item.servicios || [])

  const notasCambian =
    (data.notas || '').trim() !== (item.notas || '').trim()

  const huboCambios =
    estadoCambia ||
    formaPagoCambia ||
    indiceCambia ||
    garantesCambian ||
    serviciosCambian ||
    notasCambian

  if (!huboCambios) {
    return {
      noChanges: true
    }
  }

  if (estadoCambia) {
    confirmaciones.push({
      prioridad: 100,
      titulo:
        data.estado === 'FINALIZADO'
          ? 'Finalizar contrato'
          : 'Rescindir contrato',

      mensaje:
        `¿Confirmar cambio de estado a ${data.estado}? ` +
        `Esta acción marca el contrato como ${data.estado.toLowerCase()}.`
    })
  }

  if (indiceCambia) {

    if (item.ajustes_aplicados?.length > 0) {
      return {
        error:
          'No es posible cambiar el índice: ya fue aplicado en una actualización de este alquiler'
      }
    }

    confirmaciones.push({
      prioridad: 90,
      titulo: 'Cambiar índice',
      mensaje:
        `¿Confirmar cambio de índice de ` +
        `"${item.indice_ajuste}" a "${data.indice_ajuste}"?`
    })
  }

  if (formaPagoCambia) {
    confirmaciones.push({
      prioridad: 80,
      titulo: 'Cambiar forma de pago',
      mensaje:
        `¿Confirmar cambio de forma de pago ` +
        `de "${item.forma_pago}" a "${data.forma_pago}"?`
    })
  }

  if (serviciosCambian) {
    confirmaciones.push({
      prioridad: 20,
      titulo: 'Editar servicios',
      mensaje:
        '¿Confirmar cambios en la información de los servicios?'
    })
  }

  if (garantesCambian) {
    confirmaciones.push({
      prioridad: 20,
      titulo: 'Editar garantes',
      mensaje:
        '¿Confirmar cambios en la información de los garantes?'
    })
  }

  if (notasCambian) {
    confirmaciones.push({
      prioridad: 10,
      titulo: 'Editar notas',
      mensaje:
        '¿Confirmar cambios en las notas?'
    })
  }

  if (confirmaciones.length === 0)
    return null

  return confirmaciones.sort(
    (a, b) => b.prioridad - a.prioridad
  )[0]
}


export function propietarioFormConfirm({
  data,
  item
}) {

  const confirmaciones = []

  const nombreCambia =
    (data.nombre || '').trim() !==
    (item.nombre || '').trim()

  const apellidoCambia =
    (data.apellido || '').trim() !==
    (item.apellido || '').trim()

  const dniCambia =
    String(data.dni || '') !==
    String(item.dni || '')

  const cuitCambia =
    cleanCUIT(data.cuit || '') !==
    cleanCUIT(item.cuit || '')

  const telefonoCambia =
    (data.telefono || '').trim() !==
    (item.telefono || '').trim()

  const emailCambia =
    (data.email || '').trim() !==
    (item.email || '').trim()

  const huboCambios =
    nombreCambia ||
    apellidoCambia ||
    dniCambia ||
    cuitCambia ||
    telefonoCambia ||
    emailCambia

  if (!huboCambios) {
    return {
      noChanges: true
    }
  }

  if (dniCambia) {
    confirmaciones.push({
      prioridad: 100,
      titulo: 'Modificar DNI',
      mensaje:
        `¿Confirmar cambio de DNI de "${item.dni}" a "${data.dni}"?`
    })
  }

  if (cuitCambia) {
    confirmaciones.push({
      prioridad: 90,
      titulo: 'Modificar CUIT',
      mensaje:
        '¿Confirmar modificación del CUIT?'
    })
  }

  if (
    nombreCambia ||
    apellidoCambia
  ) {
    confirmaciones.push({
      prioridad: 70,
      titulo: 'Modificar datos personales',
      mensaje:
        '¿Confirmar cambios en nombre o apellido?'
    })
  }

  if (
    telefonoCambia ||
    emailCambia
  ) {
    confirmaciones.push({
      prioridad: 20,
      titulo: 'Modificar contacto',
      mensaje:
        '¿Confirmar cambios en información de contacto?'
    })
  }

  return confirmaciones.sort(
    (a, b) => b.prioridad - a.prioridad
  )[0]
}


export function inquilinoFormConfirm({
  data,
  item
}) {

  const confirmaciones = []

  const nombreCambia =
    (data.nombre || '').trim() !==
    (item.nombre || '').trim()

  const apellidoCambia =
    (data.apellido || '').trim() !==
    (item.apellido || '').trim()

  const dniCambia =
    String(data.dni || '') !==
    String(item.dni || '')

  const cuitCambia =
    cleanCUIT(data.cuit || '') !==
    cleanCUIT(item.cuit || '')

  const telefonoCambia =
    (data.telefono || '').trim() !==
    (item.telefono || '').trim()

  const emailCambia =
    (data.email || '').trim() !==
    (item.email || '').trim()

  const huboCambios =
    nombreCambia ||
    apellidoCambia ||
    dniCambia ||
    cuitCambia ||
    telefonoCambia ||
    emailCambia

  if (!huboCambios) {
    return {
      noChanges: true
    }
  }

  if (dniCambia) {
    confirmaciones.push({
      prioridad: 100,
      titulo: 'Modificar DNI',
      mensaje:
        `¿Confirmar cambio de DNI de "${item.dni}" a "${data.dni}"?`
    })
  }

  if (cuitCambia) {
    confirmaciones.push({
      prioridad: 90,
      titulo: 'Modificar CUIT',
      mensaje:
        '¿Confirmar modificación del CUIT?'
    })
  }

  if (
    nombreCambia ||
    apellidoCambia
  ) {
    confirmaciones.push({
      prioridad: 70,
      titulo: 'Modificar datos personales',
      mensaje:
        '¿Confirmar cambios en nombre o apellido?'
    })
  }

  if (
    telefonoCambia ||
    emailCambia
  ) {
    confirmaciones.push({
      prioridad: 20,
      titulo: 'Modificar contacto',
      mensaje:
        '¿Confirmar cambios en información de contacto?'
    })
  }

  return confirmaciones.sort(
    (a, b) => b.prioridad - a.prioridad
  )[0]
}


export function propiedadFormConfirm({
  data,
  item
}) {

  const confirmaciones = []

  const propietarioCambia =
    Number(data.id_propietario) !==
    Number(item.id_propietario)

  const direccionCambia =
    (data.calle || '').trim() !== (item.calle || '').trim() ||
    (data.numero || '').trim() !== (item.numero || '').trim() ||
    (data.departamento || '').trim() !== (item.departamento || '').trim() ||
    (data.localidad || '').trim() !== (item.localidad || '').trim()

  const tipoCambia =
    (data.tipo || '-') !==
    (item.tipo || '-')

  const ambientesCambian =
    Number(data.ambientes || 0) !==
    Number(item.ambientes || 0)

  const estadoCambia =
    data.estado !== item.estado

  const descripcionCambia =
    (data.descripcion || '').trim() !==
    (item.descripcion || '').trim()

  const huboCambios =
    propietarioCambia ||
    direccionCambia ||
    tipoCambia ||
    ambientesCambian ||
    estadoCambia ||
    descripcionCambia

  if (!huboCambios) {
    return {
      noChanges: true
    }
  }

  if (propietarioCambia) {
    confirmaciones.push({
      prioridad: 100,
      titulo: 'Cambiar propietario',
      mensaje:
        '¿Confirmar cambio de propietario de la propiedad?'
    })
  }

  if (estadoCambia) {
    confirmaciones.push({
      prioridad: 90,
      titulo: 'Cambiar estado',
      mensaje:
        `¿Confirmar cambio de estado a "${data.estado}"?`
    })
  }

  if (direccionCambia) {
    confirmaciones.push({
      prioridad: 80,
      titulo: 'Modificar dirección',
      mensaje:
        '¿Confirmar cambios en la dirección de la propiedad?'
    })
  }

  if (
    tipoCambia ||
    ambientesCambian
  ) {
    confirmaciones.push({
      prioridad: 40,
      titulo: 'Modificar características',
      mensaje:
        '¿Confirmar cambios en características de la propiedad?'
    })
  }

  if (descripcionCambia) {
    confirmaciones.push({
      prioridad: 10,
      titulo: 'Modificar descripción',
      mensaje:
        '¿Confirmar cambios en la descripción?'
    })
  }

  return confirmaciones.sort(
    (a, b) => b.prioridad - a.prioridad
  )[0]
}