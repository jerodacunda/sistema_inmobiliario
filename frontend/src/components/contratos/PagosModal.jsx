import { useEffect, useState } from 'react'

import { api } from '../../api/client'

import { Modal } from '../modals/Modal'
import { ConfirmModal } from '../modals/ConfirmModal'

export function PagosModal({ contrato, onClose, onRegistrarAjuste, onPagoActualizado }) {
  const [pagos, setPagos] = useState([])
  const [loading, setLoading] = useState(true)
  const [editandoMonto, setEditandoMonto] = useState(null) // id del pago editando
  const [montoTemp, setMontoTemp] = useState('')
  const [obsEditando, setObsEditando] = useState({}) // {id: boolean}
  const [obsTemp, setObsTemp] = useState({}) // {id: string}
  const [ajustes, setAjustes] = useState([])
  const [confirmPago, setConfirmPago] = useState(null)

  useEffect(() => {
    Promise.all([
      api.getPagos(contrato.id),
      api.getAjustes(contrato.id),
    ]).then(([p, a]) => {
      setPagos(p)
      setAjustes(a)
    }).finally(() => setLoading(false))
  }, [contrato.id])

  const togglePago = async (pago) => {
    if (pago.pagado) {
      setConfirmPago({
        titulo: 'Desmarcar pago',
        mensaje: `¿Desmarcar el pago de ${String(pago.mes).padStart(2, '0')}/${pago.anio} como no pagado?`,
        onConfirm: () => ejecutarToggle(pago),
      })
      return
    }

    // Verificar ajuste pendiente antes de marcar
    const freqMeses = contrato.frecuencia_ajuste_meses
    const [anioInicio, mesInicio] =
      contrato.fecha_inicio
        .split('-')
        .map(Number)
    const mesesDesdePago = (pago.anio - anioInicio) * 12 + (pago.mes - mesInicio)

    let hayAjustePendiente = false
    for (let m = freqMeses; m <= mesesDesdePago; m += freqMeses) {

      const totalMeses =
        (anioInicio * 12 + (mesInicio - 1)) + m

      const anioAj =
        Math.floor(totalMeses / 12)

      const mesAj =
        (totalMeses % 12) + 1

      const aplicado = ajustes.some(a => {
        const [ay, am] = a.fecha.split('-').map(Number)
        return ay === anioAj && am === mesAj
      })

      if (!aplicado) {
        hayAjustePendiente = true
        break
      }
    }

    if (hayAjustePendiente) {
      setConfirmPago({
        titulo: 'Actualización pendiente',
        mensaje: `Hay una actualización pendiente de aplicar anterior o igual a este mes. ¿Confirmar el pago de ${String(pago.mes).padStart(2, '0')}/${pago.anio} de todas formas?`,
        variante: 'warn',
        onConfirm: () => ejecutarToggle(pago),
      })
      return
    }

    ejecutarToggle(pago)
  }

  const ejecutarToggle = async (pago) => {
    const hoy = new Date().toISOString().slice(0, 10)
    const actualizado = await api.updatePago(contrato.id, pago.id, {
      pagado: !pago.pagado,
      fecha_pago: !pago.pagado ? hoy : null,
    })
    setPagos(prev => prev.map(p => p.id === pago.id ? actualizado : p))
    onPagoActualizado?.()
  }

  const updateFecha = async (pago, fecha_pago) => {
    const actualizado = await api.updatePago(contrato.id, pago.id, { fecha_pago })
    setPagos(prev => prev.map(p => p.id === pago.id ? actualizado : p))
  }

  const updateObs = async (pago, observaciones) => {
    const actualizado = await api.updatePago(contrato.id, pago.id, { observaciones })
    setPagos(prev => prev.map(p => p.id === pago.id ? actualizado : p))
  }

  const iniciarEditMonto = (pago) => {
    setEditandoMonto(pago.id)
    setMontoTemp(String(pago.monto_alquiler))
  }

  const guardarMonto = async (pago) => {
    const nuevo = parseFloat(montoTemp)
    if (!isNaN(nuevo) && nuevo !== pago.monto_alquiler) {
      const actualizado = await api.updatePago(contrato.id, pago.id, {
        monto_alquiler: nuevo,
        monto_honorario: round(nuevo * contrato.porcentaje_honorario / 100, 2),
        monto_editado: true,
      })
      setPagos(prev => prev.map(p => p.id === pago.id ? actualizado : p))
    }
    setEditandoMonto(null)
  }

  const iniciarEditObs = (pago) => {
    setObsEditando(prev => ({ ...prev, [pago.id]: true }))
    setObsTemp(prev => ({ ...prev, [pago.id]: pago.observaciones || '' }))
  }

  const guardarObs = async (pago) => {
    const texto = obsTemp[pago.id] ?? ''
    const actualizado = await api.updatePago(contrato.id, pago.id, { observaciones: texto })
    setPagos(prev => prev.map(p => p.id === pago.id ? actualizado : p))
    setObsEditando(prev => ({ ...prev, [pago.id]: false }))
  }

  function round(value, decimals) {
    return Number(Math.round(value + 'e' + decimals) + 'e-' + decimals)
  }

  const hoy = new Date()
  const mesActual = hoy.getMonth() + 1
  const anioActual = hoy.getFullYear()
  const diaHoy = hoy.getDate()

  // Cuántos meses están vencidos y sin pagar
  const vencidosImpagos = pagos.filter(p => {
    const vencido = p.anio < anioActual || (p.anio === anioActual && p.mes < mesActual)
    const vencidoEsteMes = p.anio === anioActual && p.mes === mesActual && diaHoy > 10
    return (vencido || vencidoEsteMes) && !p.pagado
  }).length

  return (
    <Modal
      title={`Pagos — ${contrato.propiedad.direccion_completa}`} onClose={onClose} large>
      <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 12 }}>
        <strong style={{ color: 'var(--text)' }}>
          {contrato.inquilino.apellido}, {contrato.inquilino.nombre}
        </strong>
        {' · '}Honorario: <strong>{contrato.porcentaje_honorario}%</strong>
        {' · '}Pago: <strong>{contrato.forma_pago === 'TRANSFERENCIA' ? '📲 Transferencia' : '💵 Efectivo'}</strong>
        {' · '}Actualiza según <strong>{contrato.indice_ajuste}</strong> cada <strong>{contrato.frecuencia_ajuste_meses} meses</strong>
      </p>
      {vencidosImpagos > 0 && (
        <div style={{
          background: 'var(--danger-bg)', border: '1px solid #FCA5A5',
          borderRadius: 6, padding: '8px 12px', marginBottom: 12,
          fontSize: 13, color: 'var(--danger)'
        }}>
          ⚠️ {vencidosImpagos} mes{vencidosImpagos > 1 ? 'es' : ''} vencido{vencidosImpagos > 1 ? 's' : ''} sin pagar
        </div>
      )}
      {loading ? (
        <div className="loading-page"><span className="spinner spinner-dark" /></div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Período</th>
              <th>Alquiler total</th>
              <th>Honorario</th>
              <th>Estado</th>
              <th>Fecha pago</th>
              <th>Observaciones</th>
            </tr>
          </thead>
          <tbody>
            {pagos.map(p => {
              const hoy = new Date()
              const diaHoy = hoy.getDate()
              const vencido = p.anio < anioActual || (p.anio === anioActual && p.mes < mesActual)
              const vencidoEsteMes = p.anio === anioActual && p.mes === mesActual && diaHoy > 10
              const atrasado = (vencido || vencidoEsteMes) && !p.pagado

              const [anioInicio, mesInicio] =
                contrato.fecha_inicio
                  .split('-')
                  .map(Number)
              const mesesDesdeInicio = (p.anio - anioInicio) * 12 + (p.mes - mesInicio)
              const esAjuste = mesesDesdeInicio > 0 &&
                mesesDesdeInicio % contrato.frecuencia_ajuste_meses === 0

              // Buscar si hay ajuste registrado para este mes
              const ajusteDelMes = ajustes.find(a => {
                const [anioA, mesA] = a.fecha.split('-').map(Number)
                return anioA === p.anio && mesA === p.mes
              })

              const estaEditandoObs = obsEditando[p.id]
              const tieneObs = p.observaciones && p.observaciones.trim() !== ''

              return (
                <>
                  {/* Fila de ajuste — se muestra encima del mes que ajusta */}
                  {esAjuste && (
                    <tr key={`ajuste-${p.id}`} style={{ borderTop: '3px double var(--accent)' }}>
                      <td colSpan={6} style={{
                        fontSize: 11, color: 'var(--text-2)', padding: '3px 14px',
                        background: 'var(--accent-bg)', fontStyle: 'italic'
                      }}>
                        <span>
                          📊 Actualización{' '}
                          {ajusteDelMes
                            ? <span style={{ color: 'var(--ok)', fontWeight: 600 }}>
                              +{ajusteDelMes.porcentaje_aplicado}% aplicada
                            </span>
                            : <span style={{ color: 'var(--text-3)' }}>pendiente —</span>
                          }
                        </span>
                        {!ajusteDelMes && onRegistrarAjuste && (
                          <button
                            className="btn btn-ghost btn-sm"
                            style={{ fontSize: 11, padding: '1px 12px', whiteSpace: 'nowrap', fontStyle: 'normal' }}
                            onClick={() => { onClose(); onRegistrarAjuste(contrato, p.mes, p.anio) }}>
                            Aplicar
                          </button>
                        )}
                      </td>
                    </tr>
                  )}

                  <tr key={p.id} style={{ background: atrasado ? 'var(--danger-bg)' : undefined }}>
                    {/* Período */}
                    <td style={{ fontWeight: 600 }}>
                      {String(p.mes).padStart(2, '0')}/{p.anio}
                    </td>

                    {/* Monto alquiler con botón de edición */}
                    <td>
                      {editandoMonto === p.id ? (
                        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
                          <input
                            type="number"
                            value={montoTemp}
                            onChange={e => setMontoTemp(e.target.value)}
                            style={{ width: 100, fontSize: 12, padding: '3px 6px' }}
                            autoFocus
                            onKeyDown={e => {
                              if (e.key === 'Enter') guardarMonto(p)
                              if (e.key === 'Escape') setEditandoMonto(null)
                            }}
                          />
                          <button className="btn btn-ghost btn-sm"
                            style={{ padding: '2px 6px', fontSize: 11 }}
                            onClick={() => guardarMonto(p)}>✓</button>
                          <button className="btn btn-ghost btn-sm"
                            style={{ padding: '2px 6px', fontSize: 11 }}
                            onClick={() => setEditandoMonto(null)}>✕</button>
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                          <span style={{
                            fontStyle: p.monto_editado ? 'italic' : 'normal',
                            color: p.monto_editado ? 'var(--accent)' : 'inherit',
                          }}>
                            ${p.monto_alquiler.toLocaleString('es-AR')}
                          </span>
                          <button className="btn btn-ghost btn-sm"
                            style={{ padding: '1px 5px', fontSize: 10, opacity: 0.5 }}
                            onClick={() => iniciarEditMonto(p)}
                            title="Editar monto">✏️</button>
                        </div>
                      )}
                    </td>

                    {/* Honorario */}
                    <td>${p.monto_honorario.toLocaleString('es-AR')}</td>

                    {/* Estado */}
                    <td>
                      <button
                        className={`badge ${p.pagado ? 'badge-ok' : atrasado ? 'badge-danger' : 'badge-neutral'}`}
                        style={{ cursor: 'pointer', border: 'none' }}
                        onClick={() => togglePago(p)}>
                        {p.pagado ? '✓ Pagado' : atrasado ? '✗ Atrasado' : 'Pendiente'}
                      </button>
                    </td>

                    {/* Fecha pago */}
                    <td>
                      {p.pagado ? (
                        <input
                          type="date"
                          defaultValue={p.fecha_pago || ''}
                          style={{ fontSize: 12, padding: '3px 6px', width: 130 }}
                          onBlur={e => {
                            if (e.target.value && e.target.value !== p.fecha_pago)
                              updateFecha(p, e.target.value)
                          }}
                        />
                      ) : '—'}
                    </td>

                    {/* Observaciones con auto-resize y botón guardar/editar */}
                    <td style={{ minWidth: 180 }}>
                      {estaEditandoObs || !tieneObs ? (
                        <div style={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
                          <textarea
                            value={obsTemp[p.id] ?? p.observaciones ?? ''}
                            onChange={e => {
                              setObsTemp(prev => ({ ...prev, [p.id]: e.target.value }))
                              // auto-resize
                              e.target.style.height = 'auto'
                              e.target.style.height = e.target.scrollHeight + 'px'
                            }}
                            onFocus={() => {
                              if (!estaEditandoObs) iniciarEditObs(p)
                            }}
                            placeholder="Observaciones..."
                            rows={1}
                            style={{
                              fontSize: 12, padding: '3px 6px', width: '100%',
                              resize: 'none', overflow: 'hidden', minHeight: 28,
                            }}
                          />
                          {estaEditandoObs && (
                            <button className="btn btn-ghost btn-sm"
                              style={{ padding: '2px 6px', fontSize: 11, whiteSpace: 'nowrap' }}
                              onClick={() => guardarObs(p)}>
                              💾
                            </button>
                          )}
                        </div>
                      ) : (
                        <div style={{ display: 'flex', gap: 4, alignItems: 'flex-start' }}>
                          <span style={{ fontSize: 12, color: 'var(--text)', flex: 1 }}>
                            {p.observaciones}
                          </span>
                          <button className="btn btn-ghost btn-sm"
                            style={{ padding: '2px 6px', fontSize: 11, opacity: 0.6 }}
                            onClick={() => iniciarEditObs(p)}
                            title="Editar observación">✏️</button>
                        </div>
                      )}
                    </td>
                  </tr>
                </>
              )
            })}
          </tbody>
        </table>
      )}
      {confirmPago && (
        <ConfirmModal
          titulo={confirmPago.titulo}
          mensaje={confirmPago.mensaje}
          variante={confirmPago.variante || 'danger'}
          onConfirm={() => { confirmPago.onConfirm(); setConfirmPago(null) }}
          onCancel={() => setConfirmPago(null)}
        />
      )}
    </Modal>
  )
}
