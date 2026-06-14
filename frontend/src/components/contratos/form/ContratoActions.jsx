export function ContratoActions({
  item,
  estadoNuevo,
  setEstadoNuevo,
  formRef,
  onSave,
  onNeedConfirm,
  onRenovar,
}) {

  if (
    !item ||
    item.estado !== 'ACTIVO'
  ) {
    return null
  }

  const getFormData = () => {
    const fd =
      new FormData(
        formRef.current
      )

    return Object.fromEntries(fd)
  }

  return (
    <div
      style={{
        marginTop: 20,
        display: 'flex',
        justifyContent: 'center',
        gap: 12,
        flexWrap: 'wrap',
      }}
    >

      <button
        type="button"
        className="btn btn-secondary"
        onClick={() =>
          onRenovar(item)
        }
      >
        🔄 Renovar contrato
      </button>

      {!estadoNuevo ? (

        <button
          type="button"
          className="btn btn-danger"
          onClick={() =>
            setEstadoNuevo(
              'PENDIENTE'
            )
          }
        >
          Finalizar contrato
        </button>

      ) : (

        <div
          style={{
            display: 'flex',
            gap: 8,
            alignItems: 'center',
          }}
        >

          <button
            type="button"
            className="btn btn-secondary"
            onClick={() =>
              setEstadoNuevo(
                null
              )
            }
          >
            Cancelar
          </button>

          <button
            type="button"
            className="btn btn-warning"
            onClick={() => {

              const data =
                getFormData()

              data.estado =
                'FINALIZADO'

              onNeedConfirm({

                titulo:
                  'Finalizar contrato',

                mensaje:
                  '¿Confirmar finalización del contrato?',

                onConfirm:
                  () => onSave(data)

              })

            }}
          >
            FINALIZAR
          </button>

          <button
            type="button"
            className="btn btn-danger"
            onClick={() => {

              const data =
                getFormData()

              data.estado =
                'RESCINDIDO'

              onNeedConfirm({

                titulo:
                  'Rescindir contrato',

                mensaje:
                  '¿Confirmar rescisión del contrato?',

                onConfirm:
                  () => onSave(data)

              })

            }}
          >
            RESCINDIR
          </button>

        </div>

      )}

    </div>
  )
}