import { Pencil, Trash2 } from 'lucide-react'
import { useNavigate } from 'react-router-dom'

import { SortableHeader } from '../crud/SortableHeader'
import { estadoPropiedadBadge } from '../badges'

export function PropiedadesTable({

  loading,
  propiedades,

  sorted,

  sortKey,
  sortDir,
  toggleSort,

  onDetalle,
  onEditar,
  onEliminar,

}) {

  const navigate = useNavigate()

  return (

    <div className="table-wrap">

      {loading ? (

        <div className="loading-page">
          <span className="spinner spinner-dark" />
          {' '}Cargando...
        </div>

      ) : propiedades.length === 0 ? (

        <div className="empty-state">
          <p>No se encontraron propiedades.</p>
        </div>

      ) : (

        <table>

          <thead>

            <tr>

              <SortableHeader
                label="Dirección"
                colKey="direccion_completa"
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={toggleSort}
              />

              <SortableHeader
                label="Tipo"
                colKey="tipo"
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={toggleSort}
              />

              <SortableHeader
                label="Amb."
                colKey="ambientes"
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={toggleSort}
              />

              <SortableHeader
                label="Propietario"
                colKey="propietario.apellido"
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={toggleSort}
              />

              <SortableHeader
                label="Estado"
                colKey="estado"
                sortKey={sortKey}
                sortDir={sortDir}
                onSort={toggleSort}
              />

              <th />

            </tr>

          </thead>

          <tbody>

            {sorted.map(p => (

              <tr
                key={p.id}
                style={{ cursor: 'pointer' }}
                onClick={() => onDetalle(p.id)}
              >

                <td>
                  {p.direccion_completa}
                </td>

                <td>
                  {p.tipo}
                </td>

                <td>
                  {p.ambientes ?? '—'}
                </td>

                <td>
                  {p.propietario.apellido}, {p.propietario.nombre}
                </td>

                <td>
                  {estadoPropiedadBadge(
                    p.estado_efectivo
                  )}
                </td>

                <td>

                  <div className="gap-8">

                    <button
                      className="btn btn-ghost btn-sm"
                      style={{
                        whiteSpace: 'nowrap'
                      }}
                      onClick={(e) => {

                        e.stopPropagation()

                        navigate(

                          `/contratos?buscar=${encodeURIComponent(

                            p.direccion_completa

                          )}`

                        )

                      }}
                    >

                      Ver alquiler →

                    </button>

                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={(e) => {

                        e.stopPropagation()

                        onEditar(p)

                      }}
                    >

                      <Pencil size={13} />

                    </button>

                    <button
                      className="btn btn-ghost btn-sm"
                      style={{
                        color: 'var(--danger)'
                      }}
                      onClick={(e) => {

                        e.stopPropagation()

                        onEliminar(p)

                      }}
                    >

                      <Trash2 size={13} />

                    </button>

                  </div>

                </td>

              </tr>

            ))}

          </tbody>

        </table>

      )}

    </div>

  )

}