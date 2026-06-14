import { Modal } from "../modals/Modal"
import { Search, Plus, Pencil, Trash2 } from 'lucide-react'



export function PropiedadDetalleModal({
  propiedad,
  onClose,
  onEdit,
  onDelete,
  onVerContrato,
}) {
  return (
    <Modal
      title="Detalle de propiedad"
      onClose={onClose}
      large
    >
      <div className="form-grid">

        <div className="form-group full">
          <label>Dirección</label>
          <div>{propiedad.direccion_completa}</div>
        </div>

        <div className="form-group">
          <label>Tipo</label>
          <div>{propiedad.tipo}</div>
        </div>

        <div className="form-group">
          <label>Ambientes</label>
          <div>{propiedad.ambientes ?? '—'}</div>
        </div>

        <div className="form-group full">
          <label>Propietario</label>
          <div>
            {propiedad.propietario.apellido}, {propiedad.propietario.nombre}
          </div>
        </div>

        <div className="form-group full">
          <label>Estado</label>

          <div>
            {propiedad.estado_efectivo === 'EN_CONTRATO'
              ? `Alquilada por ${propiedad.inquilino_actual ?? '—'} 
                 en el período ${propiedad.vigencia_contrato ?? '—'}`
              : propiedad.estado_efectivo === 'EN_VENTA'
                ? 'En venta'
                : 'Disponible'}
          </div>
        </div>

        <div className="form-group full">
          <label>Descripción</label>

          <div>
            {propiedad.descripcion || 'Sin descripción'}
          </div>
        </div>

      </div>

      <div
        className="form-actions"
        style={{ marginTop: 24 }}
      >

        <button
          className="btn btn-secondary"
          onClick={onClose}
        >
          Cerrar
        </button>

        <button
          className="btn btn-ghost"
          onClick={onVerContrato}
        >
          Ver alquiler →
        </button>

        <button
          className="btn btn-ghost"
          onClick={onEdit}
        >
          <Pencil size={14} />
        </button>

        <button
          className="btn btn-ghost"
          style={{ color: 'var(--danger)' }}
          onClick={onDelete}
        >
          <Trash2 size={14} />
        </button>

      </div>
    </Modal>
  )
}