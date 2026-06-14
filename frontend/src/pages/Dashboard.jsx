import { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useNavigate } from 'react-router-dom'
import { MESES } from '../utils/constants'
import { MesAjusteRow } from '../components/dashboard/MesAjusteRow'
import { useImpagos } from '../hooks/useImpagos'
import { DashboardStatsCards } from '../components/dashboard/StatsCards'
import { EstadoAjustesCard } from '../components/dashboard/EstadoAjustesCard'
import { VencimientosCard } from '../components/dashboard/VencimientosCard'
import { ImpagosCard } from '../components/dashboard/ImpagosCard'



export default function Dashboard() {
  const token = localStorage.getItem("token")
  const navigate = useNavigate()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [mesImpagos, setMesImpagos] = useState(() => new Date().getMonth() + 1)
  const [anioImpagos, setAnioImpagos] = useState(() => new Date().getFullYear())
  

  useEffect(() => {
    if (!token) {
      setLoading(false)
      return
    }

    api.getDashboard()
      .then(setData)
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [token])


  const {
    impagos
  } = useImpagos(
    mesImpagos,
    anioImpagos,
    !!token
  )

  const {
    impagos: impagosActuales
  } = useImpagos(
    data?.mes_actual,
    data?.anio_actual,
    !!data
  )

  if (loading) return (
    <div className="loading-page">
      <span className="spinner spinner-dark" /> Cargando...
    </div>
  )


  return (
    <>
      <div className="page-header">
        <h2>Inicio</h2>
      </div>

      <div className="page-body">

        <DashboardStatsCards
          data={data}
          impagosActuales={impagosActuales}
          navigate={navigate}
        />

        <div
          style={{
            display:'grid',
            gridTemplateColumns:
              '1fr 1fr',
            gap:16
          }}
        >

          <EstadoAjustesCard
            resumen={data?.resumen_ajustes}
            navigate={navigate}
          />

          <VencimientosCard
            contratos={
              data?.contratos_por_vencer
            }
            navigate={navigate}
          />

        </div>

        <ImpagosCard
          impagos={impagos}
          loading={loading}
          mes={mesImpagos}
          anio={anioImpagos}
          navigate={navigate}
          onPrev={() => {
            if (mesImpagos === 1) {
              setMesImpagos(12)
              setAnioImpagos(
                a => a - 1
              )
            } else {
              setMesImpagos(
                m => m - 1
              )
            }
          }}
          onNext={() => {
            if (mesImpagos === 12) {
              setMesImpagos(1)
              setAnioImpagos(
                a => a + 1
              )
            } else {
              setMesImpagos(
                m => m + 1
              )
            }
          }}
        />

      </div>
    </>
  )
}