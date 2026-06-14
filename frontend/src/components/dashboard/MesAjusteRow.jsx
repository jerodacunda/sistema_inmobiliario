import { MESES, colores } from "../../utils/constants"


export function MesAjusteRow({ info, onClick }) {
  const { mes, anio, total, ajustados, estado } = info

  if (total === 0) return null
  
  const c = colores[estado] || colores.sin_ajustes

  const icono = estado === 'completo' ? '✓' : estado === 'atrasado' ? '✗' : '○'

  return (
    <div
      onClick={onClick}
      style={{
        background: c.bg, border: `1px solid ${c.border}`,
        borderRadius: 8, padding: '10px 14px', marginBottom: 8,
        cursor: 'pointer', display: 'flex',
        alignItems: 'center', justifyContent: 'space-between',
        transition: 'opacity .15s',
      }}
      onMouseEnter={e => e.currentTarget.style.opacity = '.8'}
      onMouseLeave={e => e.currentTarget.style.opacity = '1'}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ fontSize: 16, color: c.color }}>{icono}</span>
        <span style={{ fontWeight: 600, color: 'var(--text)' }}>
          {MESES[mes]} {anio}
        </span>
      </div>
      <div style={{ fontSize: 13, color: c.color, fontWeight: 600 }}>
        {ajustados} de {total} actualizado{total !== 1 ? 's' : ''}
      </div>
    </div>
  )
}
