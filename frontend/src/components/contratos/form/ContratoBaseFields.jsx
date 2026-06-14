import { INDICES } from "../../../utils/constants"
import { FormField } from "../../FormField"

export function ContratoBaseFields({
  item,
  propiedades,
  inquilinos,
  idPropiedad,
  setIdPropiedad,
  idInquilino,
  setIdInquilino,
  indice,
  setIndice,
  formExtendido,
  setFormExtendido,
}) {

  return (
    <div className="form-grid">

      <div className="form-group full">
        <label>Propiedad</label>
        <select
          name="id_propiedad"
          required
          value={idPropiedad}
          onChange={e => setIdPropiedad(e.target.value)}
        >
          <option value="">Seleccionar propiedad...</option>

          {propiedades.map(p => (
            <option key={p.id} value={p.id}>
              {p.direccion_completa} ({p.propietario?.apellido} {p.propietario?.nombre})
            </option>
          ))}
        </select>
      </div>

      <div className="form-group full">
        <label>Inquilino</label>

        <select
          name="id_inquilino"
          required
          value={idInquilino}
          onChange={e => setIdInquilino(e.target.value)}
        >
          <option value="">Seleccionar inquilino...</option>

          {inquilinos.map(i => (
            <option key={i.id} value={i.id}>
              {i.apellido}, {i.nombre} — DNI {i.dni}
            </option>
          ))}
        </select>
      </div>

      <FormField
        label="Fecha inicio"
        name="fecha_inicio"
        type="date"
        required
      />

      <FormField
        label="Duración (meses)"
        name="duracion_meses"
        type="number"
        min={1}
        required
        defaultValue={
          item?.duracion_meses || 24
        }
      />

      <FormField
        label="Monto inicial"
        name="monto_inicial"
        type="number"
        min={0}
        required
        defaultValue={
          item?.monto_inicial || 0
        }
      />

      <FormField
        label="Frecuencia de actualización"
        name="frecuencia_ajuste_meses"
        type="number"
        min={1}
        required
        defaultValue={
          item?.frecuencia_ajuste_meses || 3
        }
      />

      <div className="form-group">

        <label>
          Forma de pago
        </label>

        <select
          name="forma_pago"
          defaultValue={
            item?.forma_pago ||
            'TRANSFERENCIA'
          }
        >
          <option value="TRANSFERENCIA">
            📲 Transferencia
          </option>

          <option value="EFECTIVO">
            💵 Efectivo
          </option>

        </select>

      </div>

      <FormField
        label="Honorario (%)"
        name="porcentaje_honorario"
        type="number"
        required
        defaultValue={
          item?.porcentaje_honorario || 5
        }
      />

      <div className="form-group">
        <label>Índice de actualización</label>

        <select
          name="indice_ajuste"
          value={indice}
          onChange={e => setIndice(e.target.value)}
        >
          {INDICES.map(i =>
            <option key={i} value={i}>{i}</option>
          )}
        </select>
      </div>

      {indice === 'FIJO' && (
        <div className="form-group">
          <FormField
            label="% fijo"
            name="porcentaje_fijo"
            type="number"
            step="0.01"
            required
          />
        </div>
      )}

      <div className="form-group full">
        <FormField
          className="full"
          label="Notas"
          name="notas"
          type="textarea"
          rows={2}
          defaultValue={item?.notas}
        />
      </div>

      <div className="form-group full">
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => setFormExtendido(prev => !prev)}
        >
          {formExtendido
            ? '▼ Ocultar detalles'
            : '▶ Agregar detalles'}
        </button>
      </div>

    </div>
  )
}