import { MESES } from '../../utils/constants'

export function AjustesPreview({

  preview,
  mes,
  anio,

  aplicando,

  seleccionadosCount,

  onCancelar,
  onAplicar,

}) {

  if (!preview) return null

  return (

    <div
      className="card"
      style={{ marginBottom: 16 }}
    >

      <div className="card-header">

        <h3>
          Detalle de actualizaciones a aplicar — {MESES[mes]} {anio}
        </h3>

      </div>

      <div
        className="card-body"
        style={{ padding: 0 }}
      >

        {['IPC', 'ICL', 'FIJO'].map(tipo => {

          const grupo =
            preview[tipo]

          if (!grupo.contratos.length)
            return null

          return (

            <div
              key={tipo}
              style={{ marginBottom: 0 }}
            >

              <div
                style={{

                  padding: '10px 20px',

                  background: 'var(--bg)',

                  fontWeight: 600,

                  fontSize: 13,

                  borderBottom:
                    '1px solid var(--border)',

                }}
              >

                Actualizan por {tipo}

              </div>

              <table>

                <thead>

                  <tr>

                    <th>Propiedad</th>

                    <th>Inquilino</th>

                    <th>%</th>

                    <th>Monto anterior</th>

                    <th></th>

                    <th>Monto actualizado</th>

                  </tr>

                </thead>

                <tbody>

                  {grupo.contratos.map(c => (

                    <tr key={c.id}>

                      <td>
                        {c.propiedad}
                      </td>

                      <td
                        style={{
                          color: 'var(--text-2)',
                          fontSize: 13
                        }}
                      >
                        {c.inquilino}
                      </td>

                      <td>

                        <div>
                          {c.porcentaje.toFixed(2)}%
                        </div>

                        {c.meses_utilizados?.length > 0 && (

                          <div
                            style={{

                              fontSize: 11,

                              marginTop: 4,

                              color: 'var(--text-3)'

                            }}
                          >

                            {c.meses_utilizados
                              .map(m =>

                                `${String(m.mes)
                                  .padStart(2, '0')}/${m.anio}`

                              )
                              .join(' + ')}

                          </div>

                        )}

                      </td>

                      <td>

                        $
                        {c.monto_actual
                          .toLocaleString('es-AR')}

                      </td>

                      <td
                        style={{
                          color: 'var(--text-3)'
                        }}
                      >
                        →
                      </td>

                      <td
                        style={{

                          fontWeight: 600,

                          color: 'var(--ok)'

                        }}
                      >

                        $
                        {c.monto_nuevo
                          .toLocaleString('es-AR')}

                      </td>

                    </tr>

                  ))}

                </tbody>

              </table>

            </div>

          )

        })}

      </div>

      <div
        style={{

          padding: '16px 20px',

          borderTop:
            '1px solid var(--border)',

          display: 'flex',

          justifyContent: 'flex-end',

          gap: 8

        }}
      >

        <button
          className="btn btn-secondary"
          onClick={onCancelar}
        >

          Cancelar

        </button>

        <button
          className="btn btn-primary"
          disabled={aplicando}
          onClick={onAplicar}
        >

          {aplicando

            ? 'Aplicando...'

            : `Aplicar ${seleccionadosCount} actualizaci${

              seleccionadosCount !== 1
                ? 'ones'
                : 'ón'

            }`

          }

        </button>

      </div>

    </div>

  )

}