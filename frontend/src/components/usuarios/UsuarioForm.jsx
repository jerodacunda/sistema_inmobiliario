import { FormField } from "../FormField"

export function UsuarioForm({ item, onSave, onCancel, saving, error, onNeedConfirm }) {

  const handle = (e) => {
    e.preventDefault()

    const fd = new FormData(e.target)
    const data = Object.fromEntries(fd)

    if (data.activo !== undefined) {
      data.activo = data.activo === 'true'
    }

    // CREACIÓN
    if (!item) {
      onSave(data)
      return
    }

    // EDICIÓN SIN CAMBIO DE PASSWORD
    if (!data.password) {
      delete data.password

      onSave(data)

      return
    }

    // EDICIÓN CON CAMBIO DE PASSWORD
    onNeedConfirm({
      titulo: 'Cambiar contraseña',

      mensaje:
        `¿Confirmar cambio de contraseña para ${item.nombre}? ` +
        `El usuario deberá utilizar la nueva contraseña en su próximo acceso.`,

      variante: 'primary',

      onConfirm: () => onSave(data),
    })
  }

  return (
    <form onSubmit={handle}>
      <div className="form-grid">
        <FormField
          className="full"
          label="Nombre completo"
          name="nombre"
          defaultValue={item?.nombre}
          required
        />

        {!item && (

          <FormField
            className="full"
            label="Email"
            name="email"
            type="email"
            required
          />

        )}

        {!item && (

          <FormField
            className="full"
            label="Contraseña"
            name="password"
            type="password"
            required
            minLength={6}
          />

        )}

        {item && (

          <FormField
            className="full"
            label={
              <>
                Nueva contraseña{' '}                
              </>
            }
            name="password"
            type="password"
            minLength={6}
            placeholder="(dejar vacío para no cambiar)"
          />

        )}

        <div className="form-group">

          <label>
            Rol <span className="required">*</span>
          </label>
          <select
            name="rol"
            defaultValue={item?.rol || 'EMPLEADO'}
            required
          >
            <option value="EMPLEADO">
              Empleado
            </option>
            <option value="ADMIN">
              Administrador
            </option>
          </select>

        </div>

        {item && (

          <div className="form-group">

            <label>
              Estado <span className="required">*</span>
            </label>

            <select
              name="activo"
              defaultValue={
                item?.activo
                  ? 'true'
                  : 'false'
              }
              required
            >
              <option value="true">
                Activo
              </option>

              <option value="false">
                Inactivo
              </option>

            </select>

          </div>

        )}
      </div>
      {error && <p className="form-error" style={{ marginTop: 12 }}>{error}</p>}
      <div className="form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancelar</button>
        <button className="btn btn-primary" disabled={saving}>
          {saving ? 'Guardando...' : 'Guardar'}
        </button>
      </div>
    </form>
  )
}
