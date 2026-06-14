import { useEffect, useState } from 'react'

import { api } from '../../api/client'

import { Modal } from '../modals/Modal'
import { ConfirmModal } from '../modals/ConfirmModal'
import { fmt } from '../../utils/formatters'

export function HistorialModal({ contrato, onClose, onAjusteDeshecho }) {
  const [ajustes, setAjustes] = useState([])
  const [loading, setLoading] = useState(true)
  const [deshaciendo, setDeshaciendo] = useState(false)
  const [error, setError] = useState('')
  const [confirmDeshacer, setConfirmDeshacer] = useState(null)
  const [montoActual, setMontoActual] = useState(contrato.monto_actual)

  const cargar = () => {
    setLoading(true)
    api.getAjustes(contrato.id)
      .then(setAjustes)
      .finally(() => setLoading(false))
  }

  useEffect(() => { cargar() }, [contrato.id])

  const deshacer = (ajuste) => {
    setConfirmDeshacer({
      titulo: 'Deshacer actualización',
      mensaje: `¿Deshacer la actualización de ${ajuste.porcentaje_aplicado}% del ${fmt(ajuste.fecha)}? El monto volverá a $${ajuste.monto_anterior.toLocaleString('es-AR')}.`,
      onConfirm: () => ejecutarDeshacer(ajuste),
    })
  }

  const ejecutarDeshacer = async (ajuste) => {
    setDeshaciendo(true)
    setError('')
    try {
      const res = await api.deshacerAjuste(contrato.id, ajuste.id)
      setMontoActual(res.monto_restaurado)
      cargar()
      onAjusteDeshecho?.()
    } catch (e) {
      setError(e.message)
    } finally {
      setDeshaciendo(false)
    }
  }

  const ultimoAjusteId = ajustes.length > 0 ? ajustes[ajustes.length - 1].id : null

  return (
    <Modal
      title={`Historial de actualizaciones — ${contrato.propiedad.direccion_completa}`}
      onClose={onClose} large>
      <p style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 16 }}>
        {contrato.inquilino.apellido}, {contrato.inquilino.nombre} · Monto actual:{' '}
        <strong style={{ color: 'var(--text)' }}>
          ${montoActual.toLocaleString('es-AR')}
        </strong>
      </p>

      {error && (
        <div style={{
          background: 'var(--danger-bg)', border: '1px solid #FCA5A5',
          borderRadius: 6, padding: '8px 12px', marginBottom: 12,
          fontSize: 13, color: 'var(--danger)'
        }}>
          ⚠️ {error}
        </div>
      )}

      {loading ? (
        <div className="loading-page"><span className="spinner spinner-dark" /> Cargando...</div>
      ) : ajustes.length === 0 ? (
        <div className="empty-state"><p>Sin actualizaciones registrados todavía.</p></div>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Monto anterior</th>
              <th>Porcentaje</th>
              <th>Monto nuevo</th>
              <th>Fecha aplicación</th>
              <th>Notas</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {ajustes.map(a => (
              <tr key={a.id}>
                <td>{fmt(a.fecha)}</td>
                <td>${a.monto_anterior.toLocaleString('es-AR')}</td>
                <td style={{ color: 'var(--ok)', fontWeight: 600 }}>
                  +{a.porcentaje_aplicado}%
                </td>
                <td style={{ fontWeight: 600 }}>
                  ${a.monto_nuevo.toLocaleString('es-AR')}
                </td>
                <td>{fmt(a.fecha_aplicacion) ||'-'}</td>
                <td style={{ color: 'var(--text-2)', fontSize: 12 }}>
                  {a.notas || '—'}
                </td>
                <td>
                  {a.id === ultimoAjusteId && (
                    <button
                      className="btn btn-ghost btn-sm"
                      style={{ color: 'var(--danger)', fontSize: 11 }}
                      disabled={deshaciendo}
                      onClick={() => deshacer(a)}
                      title="Deshacer esta actualización">
                      ↩ Deshacer
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {confirmDeshacer && (
        <ConfirmModal
          titulo={confirmDeshacer.titulo}
          mensaje={confirmDeshacer.mensaje}
          onConfirm={() => { confirmDeshacer.onConfirm(); setConfirmDeshacer(null) }}
          onCancel={() => setConfirmDeshacer(null)}
        />
      )}
    </Modal>
  )
}