import { useEffect, useState } from 'react'
import { api } from '../api/client'

export function useContratoFormData() {
  const [propiedades, setPropiedades] = useState([])
  const [inquilinos, setInquilinos] = useState([])

  useEffect(() => {
    async function load() {
      const [p, i] = await Promise.all([
        api.getPropiedades(),
        api.getInquilinos()
      ])

      setPropiedades(p)
      setInquilinos(i)
    }

    load()
  }, [])

  return {
    propiedades,
    inquilinos
  }
}