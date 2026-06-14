import { Modal } from '../modals/Modal'
import { fmt } from '../../utils/formatters'

export function ContratoDetalleModal({
  contrato,
  onClose,
  onEdit,
  onVerPagos,
}) {

  if (!contrato) return null

  return (
    <Modal
      title={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10
          }}
        >
          <span>
            {contrato.propiedad.direccion_completa}
          </span>

          <button
            className="btn btn-sm btn-ghost"
            onClick={onEdit}
            title="Editar alquiler"
          >
            ✏️
          </button>
        </div>
      }
      onClose={onClose}
      large
    >
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 20
        }}
      >

        <div
          className="form-grid"
          style={{ alignItems: 'start' }}
        >

          <div>
            <strong>Locador</strong>

            <div>
              {contrato.propietario?.apellido},{" "}
              {contrato.propietario?.nombre}
            </div>

            <div
              style={{
                fontSize: 12,
                color: 'var(--text-2)'
              }}
            >
              DNI {contrato.propietario?.dni}
            </div>
          </div>

          <div>
            <strong>Locatario</strong>

            <div>
              {contrato.inquilino.apellido},{" "}
              {contrato.inquilino.nombre}
            </div>

            <div
              style={{
                fontSize: 12,
                color: 'var(--text-2)'
              }}
            >
              DNI {contrato.inquilino.dni}
            </div>
          </div>

        </div>

        <div>
          <strong>Vigencia</strong>

          <div>
            {fmt(contrato.fecha_inicio)}
            {" → "}
            {fmt(contrato.fecha_fin)}
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border)',
            paddingTop: 12
          }}
        >
          <strong
            style={{
              fontSize: 14,
              color: 'var(--text-2)'
            }}
          >
            Información de pago
          </strong>
        </div>

        <div className="form-grid">

          <div>
            <strong>Monto actual</strong>

            <div
              style={{
                color: 'var(--ok)',
                fontWeight: 600
              }}
            >
              $
              {contrato.monto_actual?.toLocaleString('es-AR')}
            </div>
          </div>

          <div>
            <strong>Monto inicial</strong>

            <div>
              $
              {contrato.monto_inicial?.toLocaleString('es-AR')}
            </div>
          </div>

          <div>
            <strong>Actualización</strong>

            <div>
              {contrato.indice_ajuste === 'FIJO'
                ? `Fija cada ${contrato.frecuencia_ajuste_meses} meses`
                : `${contrato.indice_ajuste} · cada ${contrato.frecuencia_ajuste_meses} meses`
              }
            </div>
          </div>

          <div>
            <strong>Forma de pago</strong>

            <div>
              {contrato.forma_pago === 'TRANSFERENCIA'
                ? '📲 Transferencia'
                : '💵 Efectivo'}
            </div>
          </div>

        </div>

        <button
          type="button"
          className="btn btn-ghost"
          style={{
            alignSelf: 'flex-start',
            paddingLeft: 0
          }}
          onClick={onVerPagos}
        >
          💰 Ver pagos →
        </button>

        {contrato.notas && (
          <div>

            <strong>Notas</strong>

            <div
              style={{
                marginTop: 6,
                padding: 12,
                background: 'var(--bg)',
                borderRadius: 6,
                whiteSpace: 'pre-wrap'
              }}
            >
              {contrato.notas}
            </div>

          </div>
        )}

        <div>

          <strong>Garantes</strong>

          {contrato.garantes?.length ? (

            <div
              style={{
                marginTop: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 8
              }}
            >
              {contrato.garantes.map((g, idx) => (
                <div
                  key={idx}
                  className="card"
                  style={{ padding: 10 }}
                >
                  <div>
                    {g.apellido}, {g.nombre}
                  </div>

                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-2)'
                    }}
                  >
                    DNI {g.dni}
                    {g.telefono && ` · ${g.telefono}`}
                    {g.email && ` · ${g.email}`}
                  </div>

                </div>
              ))}
            </div>

          ) : (

            <div
              style={{
                color: 'var(--text-3)',
                marginTop: 4
              }}
            >
              Sin garantes registrados
            </div>

          )}

        </div>

        <div>

          <strong>Servicios</strong>

          {contrato.servicios?.length ? (

            <div
              style={{
                marginTop: 8,
                display: 'flex',
                flexDirection: 'column',
                gap: 8
              }}
            >
              {contrato.servicios.map((s, idx) => (

                <div
                  key={idx}
                  className="card"
                  style={{ padding: 10 }}
                >
                  <div>{s.tipo}</div>

                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-2)'
                    }}
                  >
                    {s.empresa}
                    {" · "}
                    {s.identificador}
                  </div>

                </div>

              ))}
            </div>

          ) : (

            <div
              style={{
                color: 'var(--text-3)',
                marginTop: 4
              }}
            >
              Sin servicios registrados
            </div>

          )}

        </div>

      </div>

    </Modal>
  )
}