import { useState } from 'react'
import { api } from '../../api/client'
import { MESES } from '../../utils/constants'

export function CalculadoraIndicesCard() {
  const [calc, setCalc] = useState({
    anio: new Date().getFullYear(),
    mes: new Date().getMonth() + 1,
    tipo: 'IPC',
    frecuencia: 3,
  })

  const [resultadoCalc, setResultadoCalc] = useState(null)
  const [errorCalc, setErrorCalc] = useState('')

  const calcularIndice = async () => {
    setResultadoCalc(null)
    setErrorCalc('')

    try {
      const resultado = await api.calcularIndiceEfectivo(
        calc.anio,
        calc.mes,
        calc.tipo,
        calc.frecuencia
      )

      setResultadoCalc(resultado)

    } catch (e) {

      setErrorCalc(e.message)

    }
  }

  return (
    <div
      className="calc-card mb-24"
      style={{ marginBottom: 20 }}
    >
      <div className="card-header">
        <h3>Calculadora de índices</h3>
      </div>

      <div className="card-body">

        <div className="form-grid">

          <div className="form-group">
            <label>Año</label>

            <input
              type="number"
              value={calc.anio}
              onChange={e =>
                setCalc(c => ({
                  ...c,
                  anio: e.target.value
                }))
              }
            />
          </div>

          <div className="form-group">
            <label>Mes</label>

            <select
              value={calc.mes}
              onChange={e =>
                setCalc(c => ({
                  ...c,
                  mes: e.target.value
                }))
              }
            >
              {MESES.slice(1).map((m, i) => (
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
            <label>Tipo</label>

            <select
              value={calc.tipo}
              onChange={e =>
                setCalc(c => ({
                  ...c,
                  tipo: e.target.value
                }))
              }
            >
              <option value="IPC">
                IPC
              </option>

              <option value="ICL">
                ICL
              </option>
            </select>
          </div>

          <div className="form-group">
            <label>Frecuencia</label>

            <select
              value={calc.frecuencia}
              onChange={e =>
                setCalc(c => ({
                  ...c,
                  frecuencia: parseInt(
                    e.target.value
                  )
                }))
              }
            >
              <option value={1}>
                Mensual
              </option>

              <option value={3}>
                Trimestral
              </option>

              <option value={4}>
                Cuatrimestral
              </option>

              <option value={6}>
                Semestral
              </option>

              <option value={12}>
                Anual
              </option>
            </select>
          </div>

        </div>

        <div className="form-actions">
          <button
            className="btn btn-primary"
            onClick={calcularIndice}
          >
            Calcular
          </button>
        </div>

        {resultadoCalc && (

          <div className="calc-result">

            <div className="calc-result-label">
              Índice efectivo calculado
            </div>

            <div className="calc-result-value">
              {resultadoCalc.indice.toFixed(2)}%
            </div>

            <div className="calc-months">

              <strong>
                Calculado con:
              </strong>

              <ul>
                {resultadoCalc.meses.map(
                  (m, idx) => (

                    <li key={idx}>
                      {MESES[m.mes]} {m.anio}: {m.valor}%
                    </li>

                  )
                )}
              </ul>

            </div>

          </div>

        )}

        {errorCalc && (

          <div className="calc-error">
            {errorCalc}
          </div>

        )}

      </div>
    </div>
  )
}