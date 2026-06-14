import { useState, useEffect } from 'react'
import { api } from '../../api/client'
import { FormField } from '../FormField'
import { onlyNumbers } from '../../utils/inputSanitizers'
import { propiedadFormConfirm } from '../../utils/formChangeDetect'


export function PropiedadForm({ item, onSave, onCancel, saving, error, setError, onNeedConfirm }) {
  const [propietarios, setPropietarios] = useState([])

  useEffect(() => {
    api.getPropietarios().then(setPropietarios).catch(console.error)
  }, [])

  const handle = (e) => {
    e.preventDefault()
    setError?.('')
    const fd = new FormData(e.target)
    const data = Object.fromEntries(fd)
    if (data.ambientes) data.ambientes = parseInt(data.ambientes)
    else delete data.ambientes
    if (data.id_propietario) data.id_propietario = parseInt(data.id_propietario)
    if (!data.departamento) delete data.departamento
    if (!data.descripcion) delete data.descripcion
    data.tipo =
      data.tipo?.trim()
        ? data.tipo
        : '-'
    if (item) {
      data.id_propietario =
        item.id_propietario ||
        item.propietario?.id

      const confirmacion =
        propiedadFormConfirm({
          data,
          item
        })

      if (confirmacion?.noChanges) {
        setError?.(
          'No hay cambios para guardar.'
        )
        return
      }

      if (confirmacion) {

        const payload = {
          ...data
        }

        onNeedConfirm?.({
          ...confirmacion,
          onConfirm: () =>
            onSave(payload)
        })

        return
      }
    }
    onSave(data)
  }

  return (
    <form onSubmit={handle}>
      <div className="form-grid">
        <div className="form-group full">
          <label>Propietario</label>
          <select
            name="id_propietario"
            defaultValue={item?.id_propietario}
            required
            disabled={!!item}>
            <option value="">Seleccionar propietario...</option>
            {propietarios.map(p => (
              <option key={p.id} value={p.id}>{p.apellido}, {p.nombre} — DNI {p.dni}</option>
            ))}
          </select>
        </div>
        <FormField
          label="Calle"
          name="calle"
          required
          defaultValue={item?.calle}
        />

        <FormField
          label="Número"
          name="numero"
          required
          defaultValue={item?.numero}
          inputMode="numeric"
          onInput={(e) => {
            e.target.value =
              onlyNumbers(
                e.target.value
              )
          }}
        />

        <FormField
          label="Departamento / Unidad"
          name="departamento"
          defaultValue={item?.departamento}
          placeholder="7º C "
        />

        <FormField
          label="Localidad"
          name="localidad"
          required
          defaultValue={item?.localidad}
        />

        <div className="form-group">
          <label>
            Tipo
          </label>

          <select
            name="tipo"
            defaultValue={
              item?.tipo === '-'
                ? ''
                : item?.tipo || ''
            }
          >
            <option value="">Sin especificar</option>
            <option>Departamento</option>
            <option>Casa</option>
            <option>Local comercial</option>
            <option>Oficina</option>
            <option>Otro </option>
          </select>
        </div>

        <FormField
          label="Ambientes"
          name="ambientes"
          type="number"
          min={1}
          defaultValue={item?.ambientes}
          inputMode="numeric"
        />

        <div className="form-group">
          <label>
            Estado
          </label>
          <select
            name="estado"
            defaultValue={
              item?.estado ||
              'DISPONIBLE'
            }
            disabled={
              item?.estado_efectivo === 'EN_CONTRATO'
            }
          >
            <option value="DISPONIBLE">Disponible</option>
            <option value="EN_VENTA">En venta</option>
          </select>
        </div>

        <div className="form-group full">
          <label>
            Descripción
          </label>

          <textarea
            name="descripcion"
            rows={2}
            defaultValue={
              item?.descripcion
            }
          />
        </div>
      </div>
      {error && <p className="form-error" style={{ marginTop: 12 }}>{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}
