import { MESES } from '../constants'
import { branding } from '../../config/branding'

export function generarHTMLAjustesMensuales({
  mes,
  anio,
  pendientes,
  aplicados,
  printPendientes,
  printAplicados,
}) {

  let html = `
    <h1>Actualizaciones de ${MESES[mes]} ${anio}</h1>
    <div class="subtitulo">${branding.companyName}</div>
  `

  if (printPendientes && pendientes.length > 0) {

    html += `
      <div class="seccion">
        Actualizaciones pendientes (${pendientes.length})
      </div>
    `

    html += `
      <table>
        <thead>
          <tr>
            <th>Propiedad</th>
            <th>Inquilino</th>
            <th>Monto actual</th>
            <th>Índice</th>
            <th>Frecuencia</th>
          </tr>
        </thead>

        <tbody>
          ${pendientes.map(c => `
            <tr>
              <td>${c.propiedad}</td>
              <td>${c.inquilino}</td>
              <td>
                $${c.monto_actual.toLocaleString('es-AR')}
              </td>
              <td>${c.indice_ajuste}</td>
              <td>
                ${c.frecuencia_ajuste_meses} meses
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `
  }

  if (printAplicados && aplicados.length > 0) {

    html += `
      <div class="seccion">
        Actualizaciones aplicadas (${aplicados.length})
      </div>
    `

    const gruposAplicados = {}

    aplicados.forEach(c => {

      const key =
        c.indice_ajuste === 'FIJO'
          ? `FIJO-${c.porcentaje_aplicado}`
          : `${c.indice_ajuste}-${c.frecuencia_ajuste_meses}`

      if (!gruposAplicados[key]) {
        gruposAplicados[key] = []
      }

      gruposAplicados[key].push(c)
    })

    Object.values(gruposAplicados).forEach(grupo => {

      const ejemplo = grupo[0]

      const titulo =
        ejemplo.indice_ajuste === 'FIJO'
          ? `FIJO — ${ejemplo.porcentaje_aplicado}%`
          : `${ejemplo.indice_ajuste} cada ${ejemplo.frecuencia_ajuste_meses} meses — ${ejemplo.porcentaje_aplicado}%`

      html += `<div class="grupo">${titulo}</div>`

      if (ejemplo.meses_utilizados?.length) {

        html += `
          <div
            style="
              font-size:11px;
              color:#666;
              margin:4px 0 10px 0;
            "
          >
            Calculado con:
            ${ejemplo.meses_utilizados
              .map(
                m =>
                  `${MESES[m.mes]} ${m.anio} (${m.valor}%)`
              )
              .join(' · ')}
          </div>
        `
      }

      html += `
        <table>

          <thead>
            <tr>
              <th>Propiedad</th>
              <th>Inquilino</th>
              <th>Monto anterior</th>
              <th></th>
              <th>Monto actualizado</th>
            </tr>
          </thead>

          <tbody>

            ${grupo.map(c => `

              <tr>
                <td>${c.propiedad}</td>

                <td>${c.inquilino}</td>

                <td class="dim">
                  $${c.monto_anterior?.toLocaleString('es-AR') ?? '—'}
                </td>

                <td class="dim">→</td>

                <td class="ok">
                  $${c.monto_nuevo?.toLocaleString('es-AR') ?? '—'}
                </td>
              </tr>

            `).join('')}

          </tbody>

        </table>
      `
    })
  }

  return html
}