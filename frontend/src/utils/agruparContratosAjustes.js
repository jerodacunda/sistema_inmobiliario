export function agruparContratosAjustes(
  contratosSorted
) {

  const pendientes =
    contratosSorted.filter(
      c => !c.ajuste_aplicado
    )

  const aplicados =
    contratosSorted.filter(
      c => c.ajuste_aplicado
    )

  const gruposAplicados = {}

  aplicados.forEach(c => {

    const key =

      c.indice_ajuste === 'FIJO'

        ? `FIJO-${c.porcentaje_aplicado}`

        : `${c.indice_ajuste}-${c.frecuencia_ajuste_meses}`

    if (!gruposAplicados[key]) {

      gruposAplicados[key] = []

    }

    gruposAplicados[key].push(c)

  })

  return {

    pendientes,
    aplicados,
    gruposAplicados

  }
}