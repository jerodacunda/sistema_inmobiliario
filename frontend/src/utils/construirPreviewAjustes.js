import { api } from "../api/client"

export async function construirPreviewAjustes({

  contratos,
  seleccionados,
  anio,
  mes,

}) {

  if (seleccionados.length === 0) {

    throw new Error(
      'Seleccioná al menos un contrato.'
    )

  }

  const seleccionadosData =
    contratos.filter(c =>
      seleccionados.includes(c.id)
    )

  const yaAjustados =
    seleccionadosData.filter(
      c => c.ajuste_aplicado
    )

  if (yaAjustados.length > 0) {

    throw new Error(

      `Los siguientes contratos ya tienen ajuste aplicado: ${

        yaAjustados
          .map(c => c.propiedad)
          .join(', ')

      }`

    )

  }

  const variables =
    seleccionadosData.filter(
      c => c.indice_ajuste !== 'FIJO'
    )

  const items =
    variables.map(c => ({

      tipo:
        c.indice_ajuste,

      frecuencia:
        c.frecuencia_ajuste_meses,

    }))

  const efectivos =
    items.length

      ? await api.calcularIndicesEfectivos(
          anio,
          mes,
          items
        )

      : []

  const grupos = {

    IPC: { contratos: [] },

    ICL: { contratos: [] },

    FIJO: { contratos: [] },

  }

  let idx = 0

  seleccionadosData.forEach(c => {

    let porcentaje

    let meses_utilizados = []

    if (
      c.indice_ajuste === 'FIJO'
    ) {

      porcentaje =
        c.porcentaje_fijo

    }

    else {

      const ef =
        efectivos[idx++]

      porcentaje =
        ef.indice

      meses_utilizados =
        ef.meses_utilizados

    }

    grupos[
      c.indice_ajuste
    ].contratos.push({

      ...c,

      porcentaje,

      meses_utilizados,

      monto_nuevo:

        Math.round(

          c.monto_actual *

          (

            1 +

            porcentaje / 100

          )

        )

    })

  })

  return grupos
}