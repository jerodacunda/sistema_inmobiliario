import { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { CargarIndiceCard } from '../components/indices/CargarIndiceCard'
import { CalculadoraIndicesCard } from '../components/indices/CalculadoraIndicesCard'
import { TablaIndicesCard } from '../components/indices/IndicesTableCard'


export default function Indices() {
  const { usuario } = useAuth()
  const [indices, setIndices] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const load = () => {
    api.getIndices().then(setIndices).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])


  return (
    <>
      <div className="page-header">
        <h2>Índices mensuales</h2>
      </div>

      <div className="page-body">

        <CalculadoraIndicesCard />

        {usuario?.rol === 'ADMIN' && (
          <CargarIndiceCard
            load={load}
            saving={saving}
            setSaving={setSaving}
          />
        )}

        <TablaIndicesCard
          indices={indices}
          loading={loading}
          usuario={usuario}
          load={load}
        />
      </div>
    </>
  )
}