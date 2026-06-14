import { FormField } from '../../FormField'
import { onlyNumbers, phoneChars } from '../../../utils/inputSanitizers'

export function GarantesSection({
  garantes,
  setGarantes,
  onNeedConfirm,
}) {

  const update = (idx, field, value) => {
    setGarantes(prev =>
      prev.map((g, i) =>
        i === idx
          ? { ...g, [field]: value }
          : g
      )
    )
  }

  const add = () => {
    setGarantes(prev => [
      ...prev,
      {
        nombre: '',
        apellido: '',
        dni: '',
        telefono: '',
        email: '',
      }
    ])
  }

  const remove = idx => {

    const garante =
      garantes[idx]

    const estaVacio =
      !garante.nombre?.trim() &&
      !garante.apellido?.trim() &&
      !garante.dni?.trim() &&
      !garante.telefono?.trim() &&
      !garante.email?.trim()

    const eliminar = () => {
      setGarantes(prev =>
        prev.filter((_, i) => i !== idx)
      )
    }

    if (estaVacio) {
      eliminar()
      return
    }

    onNeedConfirm({
      titulo: 'Eliminar garante',
      mensaje: '¿Eliminar este garante del contrato?',
      onConfirm: eliminar,
    })
  }

  return (
    <>
      <div className="form-group full">
        <strong>Garantes</strong>
      </div>

      {garantes.map((g, idx) => (

        <div
          key={idx}
          className="card"
          style={{ padding: 12 }}
        >

          <div className="form-grid">

            <FormField
              label="Apellido"
              value={g.apellido || ''}
              onChange={e =>
                update(
                  idx,
                  'apellido',
                  e.target.value
                )
              }
            />

            <FormField
              label="Nombre"
              value={g.nombre || ''}
              onChange={e =>
                update(
                  idx,
                  'nombre',
                  e.target.value
                )
              }
            />

            <FormField
              label="DNI"
              value={g.dni || ''}
              inputMode="numeric"
              onInput={(e) => {
                e.target.value =
                  onlyNumbers(
                    e.target.value
                  )
              }}
              onChange={e =>
                update(
                  idx,
                  'dni',
                  e.target.value
                )
              }
            />

            <FormField
              label="Teléfono"
              value={g.telefono || ''}
              inputMode="tel"
              maxLength={20}
              onInput={(e) => {
                e.target.value =
                  phoneChars(
                    e.target.value
                  )
              }}
              onChange={e =>
                update(
                  idx,
                  'telefono',
                  e.target.value
                )
              }
            />

            <FormField
              label="Email"
              type="email"
              value={g.email || ''}
              onChange={e =>
                update(
                  idx,
                  'email',
                  e.target.value
                )
              }
            />


          </div>

          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => remove(idx)}
          >
            Eliminar garante
          </button>

        </div>

      ))}

      <div className="form-group full">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={add}
        >
          + Agregar garante
        </button>
      </div>
    </>
  )
}