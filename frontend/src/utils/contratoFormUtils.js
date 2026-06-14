export function filtrarGarantes(garantes) {

  const validos = garantes.filter(g =>
    g.apellido?.trim() &&
    g.nombre?.trim() &&
    g.dni?.toString().trim()
  )

  const incompleto = garantes.some(g =>
    g.apellido?.trim() ||
      g.nombre?.trim() ||
      g.dni?.toString().trim()
      ? !(
        g.apellido?.trim() &&
        g.nombre?.trim() &&
        g.dni?.toString().trim()
      )
      : false
  )

  if (incompleto) {
    throw new Error(
      'Todos los garantes agregados deben completar Apellido, Nombre y DNI.'
    )
  }

  return validos
}

export function filtrarServicios(servicios) {

  const validos = servicios.filter(s =>
    s.tipo?.trim() &&
    s.empresa?.trim() &&
    s.identificador?.trim()
  )

  const incompleto = servicios.some(s =>
    s.tipo?.trim() ||
      s.empresa?.trim() ||
      s.identificador?.trim()
      ? !(
        s.tipo?.trim() &&
        s.empresa?.trim() &&
        s.identificador?.trim()
      )
      : false
  )

  if (incompleto) {
    throw new Error(
      'Todos los servicios agregados deben completar Tipo, Empresa e Identificador.'
    )
  }

  return validos
}

export const servicioVacio = () => ({
  tipo: 'LUZ',
  empresa: '',
  identificador: ''
})

export const garanteVacio = () => ({
  nombre: '',
  apellido: '',
  dni: '',
  telefono: '',
  email: ''
})



