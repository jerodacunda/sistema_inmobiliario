export function ConfirmModal({
  titulo,
  mensaje,
  onConfirm,
  onCancel,
  variante = 'danger',
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
}) {

  return (
    <div
      className="modal-overlay"
      onClick={e => {
        if (e.target === e.currentTarget)
          onCancel()
      }}
    >

      <div
        className="modal"
        style={{ maxWidth: 420 }}
      >

        <div className="modal-header">
          <h3>{titulo}</h3>
        </div>

        <div className="modal-body">

          <p
            style={{
              color: 'var(--text-2)',
              marginBottom: 20,
              lineHeight: 1.6,
            }}
          >
            {mensaje}
          </p>

          <div
            className="form-actions"
            style={{
              marginTop: 0,
              paddingTop: 0,
              borderTop: 'none'
            }}
          >

            <button
              className="btn btn-secondary"
              onClick={onCancel}
            >
              {cancelText}
            </button>

            <button
              className={`btn ${
                variante === 'danger'
                  ? 'btn-danger'
                  : 'btn-primary'
              }`}
              onClick={onConfirm}
            >
              {confirmText}
            </button>

          </div>
        </div>
      </div>
    </div>
  )
}