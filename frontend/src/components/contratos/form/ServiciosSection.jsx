import { useMemo } from 'react'
import { FormField } from '../../FormField'


export function ServiciosSection({
  servicios,
  setServicios,
  onNeedConfirm,
}) {

  const update = (idx, field, value) => {
    setServicios(prev =>
      prev.map((s, i) =>
        i === idx
          ? { ...s, [field]: value }
          : s
      )
    )
  }

  const remove = idx => {

    const servicio =
      servicios[idx]

    const estaVacio =
      !servicio.empresa?.trim() &&
      !servicio.identificador?.trim()

    const eliminar = () => {
      setServicios(prev =>
        prev.filter((_, i) => i !== idx)
      )
    }

    if (estaVacio) {
      eliminar()
      return
    }

    onNeedConfirm({
      titulo: 'Eliminar servicio',
      mensaje: '¿Eliminar este servicio asociado?',
      onConfirm: eliminar,
    })
  }

  const add = () => {
    setServicios(prev => [
      ...prev,
      {
        tipo: 'LUZ',
        empresa: '',
        identificador: '',
      }
    ])
  }

  return (
    <>
      <div className="form-group full">
        <strong>Servicios</strong>
      </div>

      {servicios.map((s, idx) => {

        const empresas =
          s.tipo === 'LUZ'
            ? ['EDESUR', 'EDENOR']
            : s.tipo === 'GAS'
              ? ['METROGAS']
              : []

        return (
          <div
            key={idx}
            className="card"
            style={{ padding: 12 }}
          >
            <div className="form-grid">

              <div className="form-group">
                <label>Tipo</label>

                <select
                  value={s.tipo}
                  onChange={e =>
                    update(
                      idx,
                      'tipo',
                      e.target.value
                    )
                  }
                >
                  <option value="LUZ">
                    Luz
                  </option>

                  <option value="GAS">
                    Gas
                  </option>

                  <option value="MUNICIPALIDAD">
                    Municipalidad
                  </option>
                </select>
              </div>

              <div className="form-group">
                <FormField
                  label="Empresa"
                  list={`empresa-${idx}`}
                  value={s.empresa}
                  onChange={e =>
                    update(
                      idx,
                      'empresa',
                      e.target.value
                    )
                  }
                />

                <datalist id={`empresa-${idx}`}>
                  {empresas.map(e => (
                    <option
                      key={e}
                      value={e}
                    />
                  ))}
                </datalist>
              </div>

              <div className="form-group">
                <FormField
                  label="Identificador"
                  value={s.identificador}
                  onChange={e =>
                    update(
                      idx,
                      'identificador',
                      e.target.value
                    )
                  }
                />
              </div>

            </div>

            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={() => remove(idx)}
            >
              Eliminar servicio
            </button>

          </div>
        )
      })}

      <div className="form-group full">
        <button
          type="button"
          className="btn btn-secondary"
          onClick={add}
        >
          + Agregar servicio
        </button>
      </div>
    </>
  )
}