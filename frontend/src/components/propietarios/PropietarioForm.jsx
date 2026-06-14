import { onlyNumbers, phoneChars, cleanCUIT, formatCUIT } from '../../utils/inputSanitizers'
import { FormField } from '../FormField'
import { propietarioFormConfirm } from '../../utils/formChangeDetect'

export function PropietarioForm({ item, onSave, onCancel, saving, error, setError, onNeedConfirm }) {
  const handle = (e) => {
    e.preventDefault()
    setError('')
    const fd = new FormData(e.target)
    const data = Object.fromEntries(fd.entries())

    if (item) {
      data.dni = item.dni
    }

    data.cuit =
      cleanCUIT(
        data.cuit || ''
      )

    if (
      data.cuit &&
      data.cuit.length !== 11
    ) {
      setError?.(
        'El CUIT debe tener 11 números.'
      )
      return
    }
    if (item) {

      const confirmacion =
        propietarioFormConfirm({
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

        onNeedConfirm?.({
          ...confirmacion,
          onConfirm: () =>
            onSave(data)
        })
        return
      }
    }
    onSave(data)
  }
  return (

    <form onSubmit={handle}>

      <div className="form-grid">

        <FormField
          label="Nombre"
          name="nombre"
          defaultValue={item?.nombre}
          required
        />

        <FormField
          label="Apellido"
          name="apellido"
          defaultValue={item?.apellido}
          required
        />

        <FormField
          label="DNI"
          name="dni"
          defaultValue={item?.dni}
          required
          disabled={!!item}
          inputMode="numeric"
          sanitizer={onlyNumbers}
        />

        <FormField
          label="CUIT"
          name="cuit"
          placeholder="20-35127522-4"
          defaultValue={
            item?.cuit
              ? formatCUIT(
                item.cuit
              )
              : ''
          }
          inputMode="numeric"
          maxLength={13}
          sanitizer={formatCUIT}
        />

        <FormField
          label="Teléfono"
          name="telefono"
          defaultValue={
            item?.telefono
          }
          placeholder="+5491122334455"
          inputMode="tel"
          maxLength={20}
          sanitizer={phoneChars}
        />

        <FormField
          label="Email"
          name="email"
          type="email"
          defaultValue={
            item?.email
          }
          full
        />

      </div>

      {error && (

        <p
          className="form-error"
          style={{
            marginTop: 12
          }}
        >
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

          {saving
            ? 'Guardando...'
            : 'Guardar'}

        </button>

      </div>

    </form>

  )
}