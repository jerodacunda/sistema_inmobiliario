import { useNavigate } from 'react-router-dom'
import { SortableHeader } from '../crud/SortableHeader'
import { ajusteBadge } from '../badges'
import { MESES } from '../../utils/constants'

export function AjustesTable({

  loading,
  contratos,
  pendientes,
  aplicados,
  gruposAplicados,

  seleccionados,
  setSeleccionados,

  preview,

  todosMarcados,
  setTodosMarcados,

  sortKey,
  sortDir,
  toggleSort,

  onConstruirPreview,

}) {

  const navigate = useNavigate()

  const toggleSeleccion = (id) => {

    setSeleccionados(prev =>

      prev.includes(id)

        ? prev.filter(x => x !== id)

        : [...prev, id]

    )
  }

  const toggleTodos = () => {

    if (todosMarcados) {

      setSeleccionados([])
      setTodosMarcados(false)

      return
    }

    setSeleccionados(

      contratos
        .filter(c => !c.ajuste_aplicado)
        .map(c => c.id)

    )

    setTodosMarcados(true)
  }

  return (

    <div className="card">
      <div className="card-header">
        <h3>
          Alquileres que actualizan
          {!loading && (
            <span
              style={{
                fontWeight: 400,
                color: 'var(--text-2)',
                marginLeft: 8
              }}
            >
              ({contratos.length})
            </span>
          )}
        </h3>

        {
          seleccionados.length > 0 &&
          !preview && (
            <button
              className="btn btn-primary"
              onClick={onConstruirPreview}
            >
              Actualizar {seleccionados.length}
            </button>
          )
        }
      </div>

      {loading ? (
        <div className="loading-page">
          <span className="spinner spinner-dark" />
        </div>
      ) : (
        <>

          {/* PENDIENTES */}
          {pendientes.length > 0 && (
            <>
              <div
                style={{
                  padding: '10px 20px',
                  background: 'var(--bg)',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--text-2)',
                  borderBottom: '1px solid var(--border)'
                }}
              >
                PENDIENTES ({pendientes.length})
              </div>
              <table style={{ tableLayout: 'fixed', width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ width: 50 }}>
                      <input
                        type="checkbox"
                        checked={todosMarcados}
                        onChange={toggleTodos}
                        style={{ width: 16, height: 16 }}
                      />
                    </th>
                    <th style={{ width: '28%' }}>
                      <SortableHeader
                        label="Propiedad"
                        colKey="propiedad"
                        sortKey={sortKey}
                        sortDir={sortDir}
                        onSort={toggleSort}
                      />
                    </th>
                    <th style={{ width: '24%' }}>
                      <SortableHeader
                        label="Inquilino"
                        colKey="inquilino"
                        sortKey={sortKey}
                        sortDir={sortDir}
                        onSort={toggleSort}
                      />
                    </th>
                    <th style={{ width: '18%' }}>
                      <SortableHeader
                        label="Monto"
                        colKey="monto_actual"
                        sortKey={sortKey}
                        sortDir={sortDir}
                        onSort={toggleSort}
                      />
                    </th>
                    <th style={{ width: '18%' }}>
                      Estado
                    </th>
                    <th style={{ width: 110 }} />
                  </tr>
                </thead>

                <tbody>
                  {pendientes.map(c => (
                    <tr key={c.id}>
                      <td>
                        <input
                          type="checkbox"
                          checked={
                            seleccionados.includes(c.id)
                          }
                          onChange={() =>
                            toggleSeleccion(c.id)
                          }
                          style={{ width: 16, height: 16 }}
                        />
                      </td>
                      <td style={{ fontWeight: 600 }}>
                        {c.propiedad}
                      </td>
                      <td style={{ color: 'var(--text-2)' }}>
                        {c.inquilino}
                      </td>
                      <td>
                        $
                        {c.monto_actual.toLocaleString(
                          'es-AR'
                        )}
                      </td>
                      <td>
                        {ajusteBadge(c)}
                      </td>
                      <td>
                        <button
                          className="btn btn-ghost btn-sm"
                          style={{ whiteSpace: 'nowrap' }}
                          onClick={() =>
                            navigate(
                              `/contratos?buscar=${encodeURIComponent(
                                c.propiedad +
                                ' ' +
                                c.inquilino.split(',')[0]
                              )}`
                            )
                          }
                        >
                          Ver →
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

            </>
          )}

          {/* APLICADOS */}
          {aplicados.length > 0 && (
            <>
              <div
                style={{
                  padding: '10px 20px',
                  background: 'var(--ok-bg)',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--ok)',
                  borderTop:
                    pendientes.length > 0
                      ? '2px solid var(--border)'
                      : undefined,
                  borderBottom: '1px solid var(--border)'
                }}
              >
                APLICADOS ({aplicados.length})
              </div>
              {
                Object.entries(
                  gruposAplicados
                ).map(([key, grupo]) => {
                  const ejemplo = grupo[0]
                  return (
                    <div key={key}>
                      <div
                        style={{
                          padding: '8px 20px',
                          background: 'var(--bg)',
                          fontSize: 11,
                          fontWeight: 600,
                          color: 'var(--text-2)',
                          borderBottom: '1px solid var(--border)',
                          borderTop: '8px solid var(--border-strong)'
                        }}
                      >

                        {
                          ejemplo.indice_ajuste === 'FIJO'
                            ? `FIJO — ${ejemplo.porcentaje_aplicado}%`
                            : `${ejemplo.indice_ajuste} cada ${ejemplo.frecuencia_ajuste_meses} meses — ${ejemplo.porcentaje_aplicado}%`
                        }

                        {ejemplo.meses_utilizados?.length > 0 && (
                          <div
                            style={{
                              padding: '4px 20px 10px',
                              fontSize: 11,
                              color: 'var(--text-3)',
                              borderBottom: '1px solid var(--border)',
                            }}
                          >
                            Calculado con:{' '}
                            {ejemplo.meses_utilizados.map(m =>
                              `${MESES[m.mes]} ${m.anio} (${m.valor}%)`
                            ).join(' · ')}
                          </div>
                        )}
                      </div>

                      <table style={{ tableLayout: 'fixed', width: '100%' }}>
                        <thead>
                          <tr>
                            <th style={{ width: '32%' }}>
                              Propiedad
                            </th>
                            <th style={{ width: '25%' }}>
                              Inquilino
                            </th>
                            <th style={{ width: '20%' }}>
                              Monto anterior
                            </th>
                            <th style={{ width: '3%' }}></th>
                            <th style={{ width: '20%' }}>
                              Monto actualizado
                            </th>
                            <th style={{ width: 110 }} />
                          </tr>
                        </thead>

                        <tbody>
                          {
                            grupo.map(c => (
                              <tr key={c.id}>
                                <td
                                  style={{
                                    fontWeight: 600
                                  }}
                                >
                                  {c.propiedad}
                                </td>
                                <td
                                  style={{
                                    color: 'var(--text-2)'
                                  }}
                                >
                                  {c.inquilino}
                                </td>
                                <td
                                  style={{
                                    color: 'var(--text-2)'
                                  }}
                                >
                                  $
                                  {c.monto_anterior?.toLocaleString(
                                    'es-AR'
                                  )}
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
                                  {c.monto_nuevo?.toLocaleString(
                                    'es-AR'
                                  )}
                                </td>
                                <td>
                                  <button
                                    className="btn btn-ghost btn-sm"
                                    style={{
                                      whiteSpace: 'nowrap'
                                    }}
                                    onClick={() =>
                                      navigate(
                                        `/contratos?buscar=${encodeURIComponent(
                                          c.propiedad +
                                          ' ' +
                                          c.inquilino.split(',')[0]
                                        )}`
                                      )
                                    }
                                  >
                                    Ver →
                                  </button>
                                </td>
                              </tr>
                            ))
                          }
                        </tbody>
                      </table>

                    </div>

                  )
                })
              }
            </>
          )}
        </>
      )}
    </div>
  )
}