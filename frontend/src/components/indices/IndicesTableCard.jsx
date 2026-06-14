import { useState } from 'react'
import { api } from '../../api/client'
import { ConfirmModal } from '../modals/ConfirmModal'
import { MESES } from '../../utils/constants'

export function TablaIndicesCard({
  indices,
  loading,
  usuario,
  load
}) {

  const [editando, setEditando] =
    useState(null)

  const [confirmEdit, setConfirmEdit] =
    useState(null)

  const [msg, setMsg] =
    useState('')

  return (

    <>

      <div className="card">

        <div className="card-header">
          <h3>Índices registrados</h3>
        </div>

        <div className="table-wrap indices-table-wrap">

          {loading ? (

            <div className="loading-page">
              <span className="spinner spinner-dark" />
            </div>

          ) : indices.length === 0 ? (

            <div className="empty-state">
              <p>
                No hay índices cargados aún.
              </p>
            </div>

          ) : (

            <table>

              <thead>

                <tr>

                  <th>Período</th>

                  <th>ICL (%)</th>

                  <th>IPC (%)</th>

                  <th>
                    ✏️Editar valores
                  </th>

                </tr>

              </thead>

              <tbody>

                {indices.map(i => (

                  <tr key={i.id}>

                    <td
                      style={{
                        fontWeight: 600
                      }}
                    >
                      {MESES[i.mes]} {i.anio}
                    </td>

                    <td>

                      {editando?.id === i.id &&
                      editando.campo === 'icl'

                        ? (

                        <input
                          type="number"
                          step="0.01"
                          value={
                            editando.valor ?? ''
                          }
                          onChange={e =>
                            setEditando(
                              prev => ({
                                ...prev,
                                valor:
                                  e.target.value
                              })
                            )
                          }
                          style={{
                            width: 80,
                            fontSize: 12,
                            padding: '3px 6px'
                          }}
                        />

                        )

                        : (

                        i.icl !== null
                          ? `${i.icl}%`
                          : '—'

                        )}

                    </td>

                    <td>

                      {editando?.id === i.id &&
                      editando.campo === 'ipc'

                        ? (

                        <input
                          type="number"
                          step="0.01"
                          value={
                            editando.valor ?? ''
                          }
                          onChange={e =>
                            setEditando(
                              prev => ({
                                ...prev,
                                valor:
                                  e.target.value
                              })
                            )
                          }
                          style={{
                            width: 80,
                            fontSize: 12,
                            padding: '3px 6px'
                          }}
                        />

                        )

                        : (

                        i.ipc !== null
                          ? `${i.ipc}%`
                          : '—'

                        )}

                    </td>

                    <td>

                      {editando?.id === i.id

                        ? (

                        <div className="gap-8">

                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() =>
                              setConfirmEdit(
                                editando
                              )
                            }
                          >
                            💾
                          </button>

                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() =>
                              setEditando(
                                null
                              )
                            }
                          >
                            ✕
                          </button>

                        </div>

                        )

                        : usuario?.rol === 'ADMIN' && (

                        <div className="gap-8">

                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() =>
                              setEditando({
                                id: i.id,
                                campo: 'icl',
                                valor:
                                  i.icl ?? '',
                                mes: i.mes,
                                anio: i.anio
                              })
                            }
                          >
                            ✏️ICL
                          </button>

                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() =>
                              setEditando({
                                id: i.id,
                                campo: 'ipc',
                                valor:
                                  i.ipc ?? '',
                                mes: i.mes,
                                anio: i.anio
                              })
                            }
                          >
                            ✏️IPC
                          </button>

                        </div>

                      )}

                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          )}

        </div>

        {msg && (

          <p
            style={{
              padding: 16,
              fontSize: 13,
              color:
                msg.startsWith('Error')
                  ? 'var(--danger)'
                  : 'var(--ok)'
            }}
          >
            {msg}
          </p>

        )}

      </div>

      {confirmEdit && (

        <ConfirmModal

          titulo="Editar índice"

          mensaje={`¿Modificar índice ${
            confirmEdit.campo === 'icl'
              ? 'ICL'
              : 'IPC'
          } de ${
            MESES[
              confirmEdit.mes
            ]
          } ${
            confirmEdit.anio
          }?`}

          onConfirm={async () => {

            try {

              await api.editarIndice(
                confirmEdit.id,
                {
                  [confirmEdit.campo]:
                    confirmEdit.valor === ''
                      ? null
                      : parseFloat(
                          confirmEdit.valor
                        )
                }
              )

              setMsg(
                'Índice actualizado correctamente.'
              )

              setEditando(null)

              load()

            } catch (e) {

              setMsg(
                'Error: ' +
                e.message
              )

            }

            setConfirmEdit(
              null
            )

          }}

          onCancel={() =>
            setConfirmEdit(
              null
            )
          }

        />

      )}

    </>

  )
}