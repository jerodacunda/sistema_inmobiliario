import { useState } from 'react'
import { api } from '../../api/client'
import { MESES } from '../../utils/constants'

export function CargarIndiceCard({
  load,
  saving,
  setSaving
}) {

  const [msg, setMsg] = useState('')

  const [form, setForm] = useState({
    anio: new Date().getFullYear(),
    mes: new Date().getMonth() + 1,
    icl: '',
    ipc: ''
  })

  const handleSubmit = async (e) => {

    e.preventDefault()

    setMsg('')

    const anioNum = parseInt(form.anio)
    const mesNum = parseInt(form.mes)

    try {

      const existente =
        await api.getIndicePorMes(
          anioNum,
          mesNum
        )

      if (existente) {

        const payload = {}

        if (form.icl !== '') {

          if (existente.icl !== null) {
            setMsg(
              `Error: ICL de ${MESES[mesNum]} ${anioNum} ya existe.`
            )
            return
          }

          payload.icl =
            parseFloat(form.icl)
        }

        if (form.ipc !== '') {

          if (existente.ipc !== null) {
            setMsg(
              `Error: IPC de ${MESES[mesNum]} ${anioNum} ya existe.`
            )
            return
          }

          payload.ipc =
            parseFloat(form.ipc)
        }

        await api.editarIndice(
          existente.id,
          payload
        )

      } else {

        await api.setIndice({
          anio: anioNum,
          mes: mesNum,
          icl:
            form.icl !== ''
              ? parseFloat(form.icl)
              : null,
          ipc:
            form.ipc !== ''
              ? parseFloat(form.ipc)
              : null
        })

      }

      setMsg(
        'Índice guardado correctamente.'
      )

      load()

    } catch (e) {

      setMsg(
        'Error: ' + e.message
      )

    }

  }

  return (
    <div className="card mb-24">

      <div className="card-header">
        <h3>Cargar índice del mes</h3>
      </div>

      <div className="card-body">

        <form onSubmit={handleSubmit}>

          <div className="form-grid">

            <div className="form-group">

              <label>Año</label>

              <input
                type="number"
                value={form.anio}
                onChange={e =>
                  setForm(f => ({
                    ...f,
                    anio: e.target.value
                  }))
                }
                required
              />

            </div>

            <div className="form-group">

              <label>Mes</label>

              <select
                value={form.mes}
                onChange={e =>
                  setForm(f => ({
                    ...f,
                    mes: e.target.value
                  }))
                }
              >

                {MESES.slice(1).map(
                  (m, i) => (

                    <option
                      key={i + 1}
                      value={i + 1}
                    >
                      {m}
                    </option>

                  ))}

              </select>

            </div>

            <div className="form-group">

              <label>ICL (%)</label>

              <input
                type="number"
                step="0.01"
                placeholder="ej: 3.47"
                value={form.icl}
                onChange={e =>
                  setForm(f => ({
                    ...f,
                    icl: e.target.value
                  }))
                }
              />

            </div>

            <div className="form-group">

              <label>IPC (%)</label>

              <input
                type="number"
                step="0.01"
                placeholder="ej: 2.87"
                value={form.ipc}
                onChange={e =>
                  setForm(f => ({
                    ...f,
                    ipc: e.target.value
                  }))
                }
              />

            </div>

          </div>

          {msg && (
            <p
              style={{
                fontSize: 13,
                marginTop: 12,
                color:
                  msg.startsWith('Error')
                    ? 'var(--danger)'
                    : 'var(--ok)'
              }}
            >
              {msg}
            </p>
          )}

          <div className="form-actions">

            <button
              className="btn btn-primary"
              disabled={saving}
            >
              {
                saving
                  ? 'Guardando...'
                  : 'Guardar índice'
              }
            </button>

          </div>

        </form>

      </div>

    </div>
  )
}