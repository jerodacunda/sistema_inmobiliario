import { MESES } from '../../utils/constants'

export function DashboardStatsCards({
  data,
  impagosActuales,
  navigate,
}) {

  const mesAct = data?.mes_actual
  const anioAct = data?.anio_actual

  const mesProx =
    mesAct === 12 ? 1 : mesAct + 1

  const anioProx =
    mesAct === 12
      ? anioAct + 1
      : anioAct

  return (
    <div
      className="stats-grid"
      style={{
        gridTemplateColumns:
          'repeat(4,1fr)'
      }}
    >

      <div 
        className="stat-card ok"
        style={{
              flex: 1,
              cursor: 'pointer'
            }}
        onClick={() =>
              navigate(
                `/contratos`
              )
            }>
        <div className="stat-label">
          Contratos vigentes
        </div>

        <div className="stat-value">
          {data?.total_activos ?? 0}
        </div>
      </div>

      <div
        className={`stat-card ${
          data?.ajustes_mes_actual > 0
            ? 'warn'
            : 'ok'
        }`}
      >

        <div
          style={{
            display: 'flex',
            justifyContent:
              'space-between',
            gap: 24
          }}
        >

          <div
            style={{
              flex: 1,
              cursor: 'pointer'
            }}
            onClick={() =>
              navigate(
                `/ajuste-mensual?mes=${mesAct}&anio=${anioAct}`
              )
            }
          >
            <div className="stat-label">
              Actualizan en {MESES[mesAct]}
            </div>

            <div className="stat-value">
              {data?.ajustes_mes_actual}
            </div>
          </div>

          <div
            style={{
              width: 1,
              background:
                'var(--border)'
            }}
          />

          <div
            style={{
              flex: 1,
              cursor: 'pointer'
            }}
            onClick={() =>
              navigate(
                `/ajuste-mensual?mes=${mesProx}&anio=${anioProx}`
              )
            }
          >
            <div className="stat-label">
              Actualizan en {MESES[mesProx]}
            </div>

            <div className="stat-value">
              {data?.ajustes_mes_proximo}
            </div>
          </div>

        </div>
      </div>

      <div className={`stat-card ${
        impagosActuales.length > 0
          ? 'danger'
          : 'ok'
      }`}>
        <div className="stat-label">
          Deben {MESES[mesAct]}
        </div>

        <div className="stat-value">
          {impagosActuales.length}
        </div>
      </div>

      <div className={`stat-card ${
        data?.vencimientos_proximos_60_dias > 0
          ? 'danger'
          : 'ok'
      }`}>
        <div className="stat-label">
          Vencimientos en 60 días
        </div>

        <div className="stat-value">
          {data?.vencimientos_proximos_60_dias ?? 0}
        </div>
      </div>

    </div>
  )
}