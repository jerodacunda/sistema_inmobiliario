import { Pencil, Trash2 } from 'lucide-react'
import { SortableHeader } from './SortableHeader'

export default function CrudTable({
  loading,
  items,
  columns,
  sorted,
  sortKey,
  sortDir,
  onSort,
  onEdit,
  onDelete,
}) {

  return (
    <div className="card">
      <div className="table-wrap">

        {loading ? (
          <div className="loading-page">
            <span className="spinner spinner-dark" />
            Cargando...
          </div>

        ) : items.length === 0 ? (
          <div className="empty-state">
            <p>No se encontraron registros.</p>
          </div>

        ) : (
          <table>
            <thead>
              <tr>

                {columns.map(c =>
                  c.noSort
                    ? <th key={c.key}>{c.label}</th>
                    : (
                      <SortableHeader
                        key={c.key}
                        label={c.label}
                        colKey={c.sortKey || c.key}
                        sortKey={sortKey}
                        sortDir={sortDir}
                        onSort={onSort}
                      />
                    )
                )}

                <th />

              </tr>
            </thead>

            <tbody>

              {sorted.map(item => (
                <tr key={item.id}>

                  {columns.map(c => (
                    <td key={c.key}>
                      {c.render
                        ? c.render(item)
                        : item[c.key] ?? '—'}
                    </td>
                  ))}

                  <td>
                    <div className="gap-8">

                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => onEdit(item)}
                      >
                        <Pencil size={13} />
                      </button>

                      <button
                        className="btn btn-ghost btn-sm"
                        style={{ color: 'var(--danger)' }}
                        onClick={() => onDelete(item)}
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
    </div>
  )
}