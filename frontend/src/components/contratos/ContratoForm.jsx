import { useState, useEffect, useRef } from 'react'
import { INDICES } from '../../utils/constants'
import { filtrarGarantes, filtrarServicios, servicioVacio, garanteVacio } from '../../utils/contratoFormUtils'
import { useContratoFormData } from '../../hooks/useContratoFormData'
import { GarantesSection } from './form/GarantesSection'
import { ServiciosSection } from './form/ServiciosSection'
import { ContratoActions } from './form/ContratoActions'
import { FormExpandirToggle } from './form/FormExpandirToggle'
import { ContratoBaseFields } from './form/ContratoBaseFields'
import { FormField } from '../FormField'
import { contratoFormConfirm } from '../../utils/formChangeDetect'


export function ContratoForm({ item, mode, onSave, onCancel, saving, error, setError, onNeedConfirm, onRenovar }) {
  const { propiedades, inquilinos } = useContratoFormData()
  const [idPropiedad, setIdPropiedad] = useState(item?.id_propiedad || '')
  const [idInquilino, setIdInquilino] = useState(item?.id_inquilino || '')

  const [indice, setIndice] = useState(item?.indice_ajuste || 'IPC')

  const [formExtendido, setFormExtendido] = useState(false)

  const [servicios, setServicios] = useState(
    item?.servicios?.length
      ? item.servicios
      : [])
  const [garantes, setGarantes] = useState(
    item?.garantes?.length
      ? item.garantes
      : []
  )
  const [estadoNuevo, setEstadoNuevo] = useState(null)

  useEffect(() => {
    setIdPropiedad(item?.id_propiedad || '')
    setIdInquilino(item?.id_inquilino || '')
    setIndice(item?.indice_ajuste || 'IPC')

    setFormExtendido(
      !!item?.garantes?.length ||
      !!item?.servicios?.length
    )

    setServicios(
      item?.servicios?.length
        ? item.servicios
        : []
    )

    setGarantes(
      item?.garantes?.length
        ? item.garantes
        : []
    )

  }, [item])

  const agregarServicio = () =>
    setServicios(prev => [
      ...prev,
      servicioVacio()
    ])

  const updateServicio = (idx, field, value) => {
    setServicios(prev =>
      prev.map((s, i) =>
        i === idx
          ? { ...s, [field]: value }
          : s
      )
    )
  }

  const eliminarServicio = (idx) => {
    setServicios(prev =>
      prev.filter((_, i) => i !== idx)
    )
  }

  const buildData = (form) => {
    const fd = new FormData(form)
    const data = Object.fromEntries(fd)

    data.garantes = filtrarGarantes(garantes)
    data.servicios = filtrarServicios(servicios)

    if (!data.notas)
      delete data.notas

    return data
  }

  const formRef = useRef()

  const handle = (e) => {
    e.preventDefault()

    try {
      setError?.('')
      const data = buildData(e.target)
      data.id_propiedad = parseInt(data.id_propiedad)
      data.id_inquilino = parseInt(data.id_inquilino)
      data.duracion_meses = parseInt(data.duracion_meses)
      data.monto_inicial = parseFloat(data.monto_inicial)
      data.frecuencia_ajuste_meses = parseInt(data.frecuencia_ajuste_meses)
      data.porcentaje_honorario = parseFloat(data.porcentaje_honorario)
      if (data.porcentaje_fijo)
        data.porcentaje_fijo = parseFloat(data.porcentaje_fijo)
      else
        delete data.porcentaje_fijo
      if (!data.notas)
        delete data.notas

      data.garantes = filtrarGarantes(garantes)
      data.servicios = filtrarServicios(servicios)

      if (item?.contrato_anterior_id) {
        data.contrato_anterior_id = item.contrato_anterior_id
      }

      onSave(data)

    } catch (e) {
      setError?.(e.message)
    }
  }


  if (mode === 'edit') {
    const handleEdit = (e) => {
      e.preventDefault()

      try {
        setError?.('')
        const data = buildData(e.target)

        data.indice_ajuste = indice
        if (!data.notas)
          delete data.notas

        const confirmacion =
          contratoFormConfirm({
            data,
            item,
          })

        if (confirmacion?.noChanges) {
          setError('No hay cambios para guardar.')
          return
        }

        if (confirmacion?.error) {
          setError(confirmacion.error)
          return
        }

        if (confirmacion) {
          onNeedConfirm({
            ...confirmacion,
            onConfirm: () => onSave(data)
          })

          return
        }

        onSave(data)
      } catch (e) {
        setError?.(
          e.message
        )
      }
    }
    return (
      <form ref={formRef} onSubmit={handleEdit}>
        <div className="form-grid">
          <div className="form-group full" style={{ background: 'var(--bg)', padding: 12, borderRadius: 6 }}>
            <p style={{ fontSize: 13, color: 'var(--text-2)' }}>
              <strong>{item.inquilino.apellido}, {item.inquilino.nombre}</strong> —{' '}
              {item.propiedad.direccion_completa}
            </p>
          </div>
          <div className="form-group">
            <label>Forma de pago</label>
            <select name="forma_pago" defaultValue={item.forma_pago || 'TRANSFERENCIA'}>
              <option value="TRANSFERENCIA">📲 Transferencia</option>
              <option value="EFECTIVO">💵 Efectivo</option>
            </select>
          </div>
          <div className="form-group">
            <label>Índice de actualización</label>

            <select
              value={indice}
              onChange={e =>
                setIndice(e.target.value)
              }
            >
              {INDICES.map(i => (
                <option key={i} value={i}>
                  {i}
                </option>
              ))}
            </select>
          </div>
          <FormField
            className="full"
            label="Notas"
            name="notas"
            type="textarea"
            rows={3}
            defaultValue={item?.notas}
          />

          <FormExpandirToggle
            expanded={formExtendido}
            onToggle={() =>
              setFormExtendido(!formExtendido)
            }
          />
        </div>

        {formExtendido && (
          <>
            <GarantesSection
              garantes={garantes}
              setGarantes={setGarantes}
              onNeedConfirm={onNeedConfirm}
            />

            <ServiciosSection
              servicios={servicios}
              setServicios={setServicios}
              onNeedConfirm={onNeedConfirm}
            />
          </>
        )}
        <div
          style={{
            marginTop: 20,
            display: 'flex',
            justifyContent: 'center',
            gap: 12,
            flexWrap: 'wrap'
          }}
        >

          <ContratoActions
            item={item}
            estadoNuevo={estadoNuevo}
            setEstadoNuevo={setEstadoNuevo}
            formRef={formRef}
            onNeedConfirm={onNeedConfirm}
            onSave={onSave}
            onRenovar={onRenovar}
          />

        </div>
        {error && <p className="form-error" style={{ marginTop: 12 }}>{error}</p>}
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
          <button className="btn btn-primary" disabled={saving}>{saving ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </form>
    )
  }

  return (
    <form onSubmit={handle}>

      <ContratoBaseFields
        item={item}
        propiedades={propiedades}
        inquilinos={inquilinos}
        idPropiedad={idPropiedad}
        setIdPropiedad={setIdPropiedad}
        idInquilino={idInquilino}
        setIdInquilino={setIdInquilino}
        indice={indice}
        setIndice={setIndice}
        formExtendido={formExtendido}
        setFormExtendido={setFormExtendido}
      />

      {formExtendido && (
        <>
          <GarantesSection
            garantes={garantes}
            setGarantes={setGarantes}
            onNeedConfirm={onNeedConfirm}
          />

          <ServiciosSection
            servicios={servicios}
            setServicios={setServicios}
            onNeedConfirm={onNeedConfirm}
          />
        </>
      )}

      {error && (
        <p className="form-error" style={{ marginTop: 12 }}>
          {error}
        </p>
      )}

      <div className="form-actions">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={onCancel}
        >
          Cancelar
        </button>

        <button
          className="btn btn-primary"
          disabled={saving}
        >
          {saving ? 'Guardando...' : 'Guardar'}
        </button>
      </div>

    </form>
  )
}
