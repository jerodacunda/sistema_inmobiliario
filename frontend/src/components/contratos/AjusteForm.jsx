import { useState, useEffect, useCallback } from 'react'
import { api } from '../../api/client'
import { useNavigate } from 'react-router-dom'
import { MESES } from '../../utils/constants'


export function AjusteForm({ contrato, onSave, onCancel, saving, error, mesInicial, anioInicial }) {
  const navigate = useNavigate()
  const hoy = new Date()
  const [efectivo, setEfectivo] = useState(null)
  const [mesAjuste, setMesAjuste] = useState(mesInicial || hoy.getMonth() + 1)
  const [anioAjuste, setAnioAjuste] = useState(anioInicial || hoy.getFullYear())

  useEffect(() => {
    setEfectivo(null)

    api.getIndiceAjuste(
      contrato.id,
      mesAjuste,
      anioAjuste
    )
      .then(setEfectivo)
      .catch(() => { })
  }, [contrato.id, mesAjuste, anioAjuste])

  const handle = (e) => {
    e.preventDefault()

    if (!efectivo?.porcentaje) return

    const fd = new FormData(e.target)
    const data = Object.fromEntries(fd)

    data.id_contrato = contrato.id
    data.porcentaje_aplicado = efectivo.porcentaje
    data.fecha = `${anioAjuste}-${String(mesAjuste).padStart(2, '0')}-01`

    if (!data.notas) delete data.notas

    onSave(data)
  }

  const mesNoCoincide =
    contrato.proximo_ajuste_mes &&
    (
      mesAjuste !== contrato.proximo_ajuste_mes ||
      anioAjuste !== contrato.proximo_ajuste_anio
    )

  const hayIndice =
    efectivo?.porcentaje !== null &&
    efectivo?.porcentaje !== undefined

  return (
    <form onSubmit={handle}>
      <div style={{ background: 'var(--bg)', padding: 12, borderRadius: 6, marginBottom: 16, fontSize: 13 }}>
        <strong>{contrato.inquilino.apellido}, {contrato.inquilino.nombre}</strong>
        <span style={{ color: 'var(--text-2)' }}> — {contrato.propiedad.direccion_completa}</span>
        <div style={{ marginTop: 4, color: 'var(--text-2)' }}>
          Monto actual: <strong style={{ color: 'var(--text)' }}>
            ${contrato.monto_actual.toLocaleString('es-AR')}
          </strong>
          {' · '} Índice: <strong style={{ color: 'var(--text)' }}>{contrato.indice_ajuste}</strong>
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label>Mes del ajuste</label>
          <div style={{ display: 'flex', gap: 8 }}>
            <select value={mesAjuste} onChange={e => setMesAjuste(parseInt(e.target.value))} style={{ flex: 1 }}>
              {MESES.slice(1).map((m, i) => (
                <option key={i + 1} value={i + 1}>{m}</option>
              ))}
            </select>
            <input type="number" value={anioAjuste}
              onChange={e => setAnioAjuste(parseInt(e.target.value))}
              style={{ width: 80 }} min={2020} max={2040} />
          </div>
        </div>

        <div className="form-group">
          <label>Índice aplicado (%)</label>

          <div style={{
            display: 'flex',
            gap: 8,
            alignItems: 'center'
          }}>
            <div style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius)',
              border: '1px solid var(--border-strong)',
              background: 'var(--bg)',
              fontSize: 13.5,
              flex: 1,
              color: hayIndice ? 'var(--text)' : 'var(--text-3)',
              fontWeight: hayIndice ? 600 : 400,
            }}>
              {efectivo === null
                ? 'Calculando...'
                : hayIndice
                  ? `${efectivo.porcentaje}%`
                  : '—'}
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              style={{ whiteSpace: 'nowrap' }}
              onClick={() => {
                onCancel()
                navigate('/indices')
              }}
            >
              Ir a Índices →
            </button>
          </div>

          {efectivo && !hayIndice && (
            <p
              className="form-error"
              style={{ marginTop: 4 }}
            >
              {efectivo.aviso}
            </p>
          )}
        </div>

        {
          efectivo?.meses_utilizados?.length > 0 && (
            <div className="form-group full">
              <div style={{
                background: 'var(--bg)',
                border: '1px solid var(--border)',
                borderRadius: 6,
                padding: '10px 12px',
                fontSize: 13
              }}>
                <strong>
                  Cálculo utilizado
                </strong>

                <div
                  style={{
                    marginTop: 6,
                    color: 'var(--text-2)'
                  }}
                >
                  {efectivo.fuente} ·
                  {' '}
                  Frecuencia:
                  {' '}
                  {efectivo.frecuencia}
                  {' '}
                  meses
                </div>

                <ul
                  style={{
                    marginTop: 8,
                    paddingLeft: 18
                  }}
                >
                  {efectivo.meses_utilizados.map((m, idx) => (
                    <li key={idx}>
                      {MESES[m.mes]} {m.anio}
                      {' '}
                      →
                      {' '}
                      {m.valor}%
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )
        }

        {mesNoCoincide && (
          <div className="form-group full">
            <div style={{
              background: 'var(--warn-bg)', border: '1px solid #FCD34D',
              borderRadius: 6, padding: '8px 12px', fontSize: 13, color: 'var(--warn)'
            }}>
              ⚠️ La próxima actualización es en {MESES[contrato.proximo_ajuste_mes]} {contrato.proximo_ajuste_anio}.
            </div>
          </div>
        )}

        <div className="form-group full">
          <label>Notas (opcional)</label>
          <textarea name="notas" rows={2} />
        </div>
      </div>

      {error && <p className="form-error" style={{ marginTop: 12 }}>{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
        <button className="btn btn-primary" disabled={saving || !hayIndice}>
          {saving ? 'Guardando...' : 'Aplicar actualización'}
        </button>
      </div>
    </form>
  )
}