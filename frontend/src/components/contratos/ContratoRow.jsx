import { History, Trash2 } from 'lucide-react'
import { fmt } from "../../utils/formatters"
import { emojiFP } from "../../utils/other_utils"
import { MESES } from "../../utils/constants"
import { diasBadge, estadoContratoBadge, PagoTrimestreBadge } from '../badges'


function esMesDeAjuste(contrato, anio, mes) {
  const [anioInicio, mesInicio] =
    contrato.fecha_inicio
      .split('-')
      .map(Number)

  const mesesDesde =
    (anio - anioInicio) * 12 +
    (mes - mesInicio)

  return (
    mesesDesde > 0 &&
    mesesDesde % contrato.frecuencia_ajuste_meses === 0
  )
}

function esMesDeAjusteAplicado(contrato, anio, mes) {
  return (contrato.ajustes_aplicados || []).some(a => a.anio === anio && a.mes === mes)
}


export function ContratoRow({ c, onEdit, onHistorial, onPagos, onDelete, onOpen, extendido, verTrimestre }) {
  const meses = c.meses_trimestre || []
  const pt = c.pagos_trimestre || {}

  return (
    <tr
      onClick={() => onOpen(c)}
      style={{
        cursor: 'pointer',
      }}
    >
      {/* Propiedad */}
      <td>
        <div style={{ fontWeight: 600 }}>{c.propiedad.direccion_completa}</div>
        <div style={{ fontSize: 12, color: 'var(--text-2)' }}>{c.propiedad.tipo}</div>
      </td>

      {/* Inquilino */}
      <td>
        <div>{c.inquilino.apellido}, {c.inquilino.nombre}</div>
        <div style={{ fontSize: 12, color: 'var(--text-2)' }}>{c.inquilino.telefono}</div>
      </td>

      {/* Monto */}
      <td>
        <div style={{ fontWeight: 600 }}>${c.monto_actual.toLocaleString('es-AR')}</div>
        {c.monto_actual !== c.monto_inicial && (
          <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
            Inicial: ${c.monto_inicial.toLocaleString('es-AR')}
          </div>
        )}
      </td>

      {/* Al día */}
      {!verTrimestre && (
        <td style={{ textAlign: 'center' }}>
          {c.al_dia
            ? (
              <span
                className="badge badge-ok"
                style={{ fontSize: 13 }}
              >
                ✓
              </span>
            )
            : (
              <span
                className="badge badge-danger"
                style={{ fontSize: 13 }}
              >
                ✗
              </span>
            )
          }
        </td>
      )}

      {/* Pagos trimestre */}
      {verTrimestre && (
        <td>
          <div style={{ display: 'flex', gap: 0, alignItems: 'center', justifyContent: 'center' }}>
            {meses.map(({ anio, mes }, idx) => {
              const key = `${anio}-${mes < 10 ? '0' + mes : mes}`
              const estado = pt[key]
              const esAjuste = esMesDeAjuste(c, anio, mes)

              let colorBarra = 'transparent'
              if (esAjuste) {
                // Buscar en el historial de ajustes aplicados del contrato
                const aplicado = (c.ajustes_aplicados || []).some(
                  a => a.anio === anio && a.mes === mes
                )
                colorBarra = aplicado ? 'var(--ok)' : 'var(--danger)'
              }

              return (
                <div key={key} style={{ display: 'flex', alignItems: 'center' }}>
                  {esAjuste && (
                    <div style={{
                      width: 2, height: 28, borderRadius: 1,
                      background: colorBarra, marginRight: 4,
                      flexShrink: 0,
                    }} />
                  )}
                  <div style={{ textAlign: 'center', minWidth: 32 }}>
                    {estado === 'no_aplica'
                      ? <span style={{ color: 'var(--text-3)', fontSize: 11 }}>—</span>
                      : <span className={`badge ${estado === 'pagado' ? 'badge-ok' :
                        estado === 'atrasado' ? 'badge-danger' : 'badge-neutral'
                        }`} style={{ fontSize: 11, padding: '1px 6px' }}>
                        {estado === 'pagado' ? '✓' : estado === 'atrasado' ? '✗' : '·'}
                      </span>
                    }
                    <div style={{ fontSize: 10, color: 'var(--text-3)', marginTop: 2 }}>
                      {MESES[mes]?.slice(0, 3)}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </td>
      )}

      {/* Próxima actualización */}
      <td>
        {c.proximo_ajuste_mes ? (
          <>
            <div style={{ fontWeight: 500 }}>
              {MESES[c.proximo_ajuste_mes]} {c.proximo_ajuste_anio}
            </div>

            <div
              style={{
                fontSize: 11,
                color: 'var(--text-3)',
                marginTop: 1,
              }}
            >
              cada {c.frecuencia_ajuste_meses} meses
            </div>

            <div style={{ fontSize: 12, marginTop: 4 }}>
              {c.proximo_ajuste_aplicado
                ? <span className="badge badge-ok">✓ Aplicada</span>
                : <>{diasBadge(c.dias_para_proximo_ajuste)} · {c.indice_ajuste}</>
              }
            </div>
          </>
        ) : (
          <span className="badge badge-neutral">
            Sin actualización pendiente
          </span>
        )}
      </td>

      {/* Vigencia — solo en extendido */}
      {extendido && (
        <td>
          <div>{fmt(c.fecha_inicio)} → {fmt(c.fecha_fin)}</div>
          <div style={{ fontSize: 12, color: 'var(--text-2)' }}>
            Vence en: {diasBadge(c.dias_para_vencimiento)}
          </div>
        </td>
      )}      

      {/* Forma de pago — solo en extendido */}
      {extendido && (
        <td style={{ textAlign: 'center', fontSize: 28 }}>
          {emojiFP(c.forma_pago)}
        </td>
      )}

      {/* Estado — solo en extendido */}
      {extendido && (
        <td>{estadoContratoBadge(c.estado)}</td>
      )}

      {/* Acciones */}
      <td>
        <div className="gap-8" style={{ flexWrap: 'nowrap' }}>
          <button className="btn btn-sm btn-secondary" onClick={(e) => { e.stopPropagation(); onPagos(c) }}
            title="Ver pagos">
            💰 Pagos
          </button>
          {extendido && (
            <>
              <button className="btn btn-sm btn-ghost" onClick={(e) => { e.stopPropagation(); onHistorial(c) }}
                title="Historial ajustes">
                <History size={13} />
              </button>
              <button className="btn btn-sm btn-ghost" onClick={(e) => { e.stopPropagation(); onEdit(c) }}
                title="Editar">
                ✏️
              </button>
              {c.estado === 'RESCINDIDO' && (
                <button className="btn btn-ghost btn-sm"
                  style={{ color: 'var(--danger)' }}
                  onClick={(e) => { e.stopPropagation(); onDelete(c) }}>
                  <Trash2 size={13} />
                </button>
              )}
            </>
          )}
        </div>
      </td>
    </tr>
  )
}