import { useState } from 'react'
import { usePrint } from '../components/modals/PrintModal'
import { generarHTMLAjustesMensuales } from '../utils/print/generarHTMLAjustesMensuales'
import { MESES } from '../utils/constants'

export function useAjusteMensualPrint({
  mes,
  anio,
  pendientes,
  aplicados,
}) {

  const { imprimir } = usePrint()

  const [showPrint, setShowPrint] =
    useState(false)

  const [printPendientes, setPrintPendientes] =
    useState(true)

  const [printAplicados, setPrintAplicados] =
    useState(true)

  const ejecutarImpresion = () => {

    imprimir(

      `Ajustes ${MESES[mes]} ${anio}`,

      generarHTMLAjustesMensuales({
        mes,
        anio,
        pendientes,
        aplicados,
        printPendientes,
        printAplicados,
      })

    )

    setShowPrint(false)
  }

  return {

    showPrint,
    setShowPrint,

    printPendientes,
    setPrintPendientes,

    printAplicados,
    setPrintAplicados,

    ejecutarImpresion
  }
}