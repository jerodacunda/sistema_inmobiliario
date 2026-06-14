export function FormExpandirToggle({
  expanded,
  onToggle,
}) {

  return (

    <div className="form-group full">

      <button
        type="button"
        className="btn btn-ghost"
        onClick={onToggle}
      >

        {expanded
          ? '▼ Ocultar detalles'
          : '▶ Editar detalles'}

      </button>

    </div>

  )
}