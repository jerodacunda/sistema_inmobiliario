import { useEffect, useState } from 'react'
import { api } from '../api/client'

export function useImpagos(mes, anio, enabled = true) {
  const [impagos, setImpagos] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!enabled) return

    setLoading(true)

    api.getImpagos(anio, mes)
      .then(setImpagos)
      .catch(console.error)
      .finally(() => setLoading(false))

  }, [mes, anio, enabled])

  return {
    impagos,
    loading,
    cantidad: impagos.length
  }
}