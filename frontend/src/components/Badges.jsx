export function diasBadge(dias) {
  if (dias === null || dias === undefined) return null
  if (dias < 0) return <span className="badge badge-neutral">Vencido</span>
  if (dias <= 15) return <span className="badge badge-danger">{dias}d</span>
  if (dias <= 30) return <span className="badge badge-warn">{dias}d</span>
  return <span className="badge badge-ok">{dias}d</span>
}

export function estadoContratoBadge(estado) {
  if (estado === 'ACTIVO') return <span className="badge badge-ok">●</span>
  if (estado === 'FINALIZADO') return <span className="badge badge-neutral">●</span>
  if (estado === 'RESCINDIDO') return <span className="badge badge-danger">●</span>
}

export function PagoTrimestreBadge({ estado, mes, anio }) {
  if (estado === 'no_aplica') return <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>
  const cfg = {
    pagado: { cls: 'badge-ok', label: '✓' },
    atrasado: { cls: 'badge-danger', label: '✗' },
    pendiente: { cls: 'badge-neutral', label: '·' },
  }[estado] || { cls: 'badge-neutral', label: '?' }
  return (
    <div style={{ textAlign: 'center' }}>
      <span className={`badge ${cfg.cls}`} style={{ fontSize: 11, padding: '1px 6px' }}>
        {cfg.label}
      </span>
      <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 2 }}>
        {MESES[mes]?.slice(0, 3)}
      </div>
    </div>
  )
}

export function ajusteBadge(c) {
  if (c.ajuste_aplicado)
    return <span className="badge badge-ok">✓ Aplicada ({c.porcentaje_aplicado}%)</span>
  return <span className="badge badge-warn">Pendiente</span>
}

export function estadoPropiedadBadge(estado) {
  if (estado === 'EN_CONTRATO') return <span className="badge badge-accent">En contrato de alquiler</span>
  if (estado === 'EN_VENTA') return <span className="badge badge-warn">En venta</span>
  return <span className="badge badge-ok">Disponible</span>
}