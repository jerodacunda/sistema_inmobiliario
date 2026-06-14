import { PrintModal } from '../modals/PrintModal'

export function AjustesPrintModal({

  open,
  onClose,

  printPendientes,
  setPrintPendientes,

  printAplicados,
  setPrintAplicados,

  pendientes,
  aplicados,

  onPrint,

}) {

  if (!open)
    return null

  return (

    <PrintModal
      titulo="Imprimir ajustes"
      onClose={onClose}
    >

      <p
        style={{
          fontSize: 13,
          color: 'var(--text-2)',
          marginBottom: 16
        }}
      >
        Seleccioná qué tablas incluir en la impresión:
      </p>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          marginBottom: 20
        }}
      >

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer'
          }}
        >

          <input
            type="checkbox"
            checked={printPendientes}
            onChange={e =>
              setPrintPendientes(
                e.target.checked
              )
            }
          />

          <div>

            <div style={{ fontWeight: 600 }}>
              Actualizaciones sin aplicar
            </div>

            <div
              style={{
                fontSize: 12,
                color: 'var(--text-2)'
              }}
            >

              {pendientes.length} contrato
              {pendientes.length !== 1 ? 's' : ''}

            </div>

          </div>

        </label>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer'
          }}
        >

          <input
            type="checkbox"
            checked={printAplicados}
            onChange={e =>
              setPrintAplicados(
                e.target.checked
              )
            }
          />

          <div>

            <div style={{ fontWeight: 600 }}>
              Actualizaciones aplicadas
            </div>

            <div
              style={{
                fontSize: 12,
                color: 'var(--text-2)'
              }}
            >

              {aplicados.length} contrato
              {aplicados.length !== 1 ? 's' : ''}

            </div>

          </div>

        </label>

      </div>

      {

        !printPendientes &&
        !printAplicados && (

          <p
            style={{
              fontSize: 12,
              color: 'var(--danger)',
              marginBottom: 12
            }}
          >

            Seleccioná al menos una tabla.

          </p>

        )

      }

      <div className="form-actions">

        <button
          className="btn btn-secondary"
          onClick={onClose}
        >

          Cancelar

        </button>

        <button
          className="btn btn-primary"
          disabled={
            !printPendientes &&
            !printAplicados
          }
          onClick={onPrint}
        >

          🖨️ Imprimir

        </button>

      </div>

    </PrintModal>

  )
}