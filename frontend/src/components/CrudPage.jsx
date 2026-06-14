import { useUrlSearch } from '../hooks/useUrlSearch'
import { useSortedData } from '../hooks/useSortedData'

import CrudToolbar from '../components/crud/CrudToolbar'
import CrudTable from '../components/crud/CrudTable'

import { useCrudPage } from '../hooks/useCrudPage'
import { Modal } from './modals/Modal'
import { ConfirmModal } from './modals/ConfirmModal'

export function CrudPage(props) {

  const [

    search,
    setSearch,

  ] = useUrlSearch()

  const crud = useCrudPage({

    fetchFn: props.fetchFn,
    onSave: props.onSave,
    onDelete: props.onDelete,

    search,

  })

  const {

    sorted,
    sortKey,
    sortDir,
    toggleSort,

  } = useSortedData(
    crud.items
  )

  return (

    <>

      <CrudToolbar

        title={props.title}

        search={search}
        setSearch={setSearch}

        searchPlaceholder={
          props.searchPlaceholder
        }

        addLabel={props.addLabel}

        extraActions={
          props.extraActions
        }

        canCreate={!!props.onSave}

        onCreate={
          crud.openCreate
        }

      />

      <div className="page-body">

        {crud.error && (
          <div
            className="alert-row danger"
            style={{ marginBottom: 16 }}
          >
            <div className="alert-row-main">
              {crud.error}
            </div>
          </div>
        )}

        <CrudTable

          loading={crud.loading}

          items={crud.items}

          sorted={sorted}

          columns={props.columns}

          sortKey={sortKey}
          sortDir={sortDir}

          onSort={toggleSort}

          onEdit={crud.openEdit}

          onDelete={crud.setConfirm}

        />

      </div>

      {crud.modal && (

        <Modal
          title={
            crud.modal.mode === 'create'
              ? props.addLabel
              : 'Editar'
          }
          onClose={crud.closeModal}
        >

          {props.renderForm({

            item: crud.modal.item,

            onSave: crud.save,

            onCancel: crud.closeModal,

            saving: crud.saving,

            error: crud.error,

            setError: crud.setError,

            onNeedConfirm:
              crud.setActionConfirm,

          })}

        </Modal>

      )}

      {crud.confirm && (

        <ConfirmModal

          titulo="Eliminar registro"

          mensaje="¿Confirmás que querés eliminar este registro? Esta acción no se puede deshacer."

          confirmText="Eliminar"

          variante="danger"

          onConfirm={() =>
            crud.remove(
              crud.confirm
            )
          }

          onCancel={() =>
            crud.setConfirm(null)
          }

        />

      )}

      {crud.actionConfirm && (

        <ConfirmModal

          titulo={
            crud.actionConfirm.titulo
          }

          mensaje={
            crud.actionConfirm.mensaje
          }

          variante={
            crud.actionConfirm.variante
          }

          onCancel={() =>
            crud.setActionConfirm(null)
          }

          onConfirm={() => {

            crud.actionConfirm.onConfirm()

            crud.setActionConfirm(null)

          }}

        />

      )}

    </>

  )
}