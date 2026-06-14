import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'

export function useUrlSearch() {
  const [searchParams, setSearchParams] = useSearchParams()

  const [search, setSearch] = useState(
    searchParams.get('buscar') || ''
  )

  // URL -> estado
  useEffect(() => {
    const valorUrl = searchParams.get('buscar') || ''

    if (valorUrl !== search) {
      setSearch(valorUrl)
    }
  }, [searchParams])

  // estado -> URL
  useEffect(() => {
    const params = new URLSearchParams(searchParams)

    if (search.trim()) {
      params.set('buscar', search)
    } else {
      params.delete('buscar')
    }

    setSearchParams(params, { replace: true })
  }, [search, searchParams, setSearchParams])

  return [search, setSearch]
}