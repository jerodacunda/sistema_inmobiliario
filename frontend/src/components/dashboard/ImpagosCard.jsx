import { MESES }
from '../../utils/constants'

import {
  emojiFP
} from '../../utils/other_utils'

export function ImpagosCard({
  impagos = [],
  loading,
  mes,
  anio,
  onPrev,
  onNext,
  navigate
}) {

  return (

    <div
      className="card"
      style={{
        marginTop: 16
      }}
    >

      <div className="card-header">

        <h3
          style={{
            display: 'flex',
            alignItems:
              'center',

            gap: 12
          }}
        >

          <button
            className="
              btn
              btn-ghost
              btn-sm
            "
            style={{
              padding:
                '2px 8px',

              fontSize:
                16
            }}
            onClick={onPrev}
          >
            ‹
          </button>

          Adeudan {
            MESES[mes]
          } {anio}

          <button
            className="
              btn
              btn-ghost
              btn-sm
            "
            style={{
              padding:
                '2px 8px',

              fontSize:
                16
            }}
            onClick={onNext}
          >
            ›
          </button>

        </h3>

        {!loading && (

          <span
            style={{
              fontSize:
                13,

              color:
                impagos.length > 0
                  ? 'var(--danger)'
                  : 'var(--ok)'
            }}
          >

            {impagos.length > 0
              ? `${impagos.length} contrato${
                  impagos.length !== 1
                    ? 's'
                    : ''
                }`
              : 'Al día ✓'
            }

          </span>

        )}

      </div>

      {loading ? (

        <div
          className="loading-page"
          style={{
            height: 80
          }}
        >

          <span
            className="
              spinner
              spinner-dark
            "
          />

        </div>

      ) : impagos.length === 0 ? (

        <div
          className="empty-state"
          style={{
            padding:
              '24px'
          }}
        >

          <p>

            Todos los contratos
            están al día en {
              MESES[mes]
            }.

          </p>

        </div>

      ) : (

        <div className="table-wrap">

          <table>

            <thead>

              <tr>

                <th>
                  Propiedad
                </th>

                <th>
                  Inquilino
                </th>

                <th>
                  Monto
                </th>

                <th
                  style={{
                    width: 40
                  }}
                >
                  Pago
                </th>

              </tr>

            </thead>

            <tbody>

              {impagos.map(c => (

                <tr
                  key={c.id}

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

                  <td
                    style={{
                      fontWeight:
                        600
                    }}
                  >
                    {c.propiedad}
                  </td>

                  <td>
                    {c.inquilino}
                  </td>

                  <td>
                    $
                    {c.monto.toLocaleString(
                      'es-AR'
                    )}
                  </td>

                  <td
                    style={{
                      textAlign:
                        'center',

                      fontSize:
                        28
                    }}
                  >
                    {
                      emojiFP(
                        c.forma_pago
                      )
                    }
                  </td>

                </tr>

              ))}

            </tbody>

          </table>

        </div>

      )}

    </div>

  )
}