import { Clock, CheckCircle} from 'lucide-react'
import { diasColor } from '../../utils/other_utils'
import { fmtMes } from '../../utils/formatters'


export function VencimientosCard({
  contratos = [],
  navigate
}) {

  return (
    <div className="card">

      <div className="card-header">

        <h3
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}
        >
          <Clock
            size={15}
            style={{
              color:
                'var(--danger)'
            }}
          />

          Vencimientos próximos

        </h3>

      </div>

      <div
        className="card-body"
        style={{
          padding:
            '12px 16px'
        }}
      >

        {contratos.length === 0 ? (

          <div className="empty-state">

            <CheckCircle size={28} />

            <p>
              Sin vencimientos
              en los próximos
              60 días
            </p>

          </div>

        ) : (

          contratos.map(c => (

            <div
              key={c.id}
              className={`alert-row ${
                diasColor(
                  c.dias_para_vencimiento
                )
              }`}
              style={{
                cursor:
                  'pointer'
              }}
              onClick={() =>
                navigate(
                  `/contratos?buscar=${encodeURIComponent(
                    c.busqueda
                  )}`
                )
              }
            >

              <div
                className="alert-row-main"
              >

                <strong>
                  {c.propiedad}
                </strong>

                <small>
                  {c.inquilino}
                </small>

              </div>

              <div
                style={{
                  textAlign:
                    'right',

                  flexShrink:
                    0
                }}
              >

                <div
                  style={{
                    fontWeight:
                      600,

                    fontSize:
                      13
                  }}
                >
                  {fmtMes(
                    c.fecha_fin
                  )}
                </div>

                <div
                  style={{
                    fontSize:
                      11,

                    color:
                      'var(--text-2)'
                  }}
                >
                  en {
                    c.dias_para_vencimiento
                  } días
                </div>

              </div>

            </div>

          ))

        )}

      </div>

    </div>
  )
}