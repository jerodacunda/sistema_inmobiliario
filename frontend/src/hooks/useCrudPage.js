import { useState, useEffect, useCallback } from 'react'

export function useCrudPage({
  fetchFn,
  onSave,
  onDelete,
  search,
}) {

  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)

  const [modal, setModal] = useState(null)
  const [confirm, setConfirm] = useState(null)
  const [actionConfirm, setActionConfirm] = useState(null)

  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const load = useCallback(async (q) => {
    setLoading(true)

    try {
      const data = await fetchFn(q)
      setItems(data)
    } finally {
      setLoading(false)
    }
  }, [fetchFn])

  useEffect(() => {
    const timer = setTimeout(() => {
      load(search)
    }, 300)

    return () => clearTimeout(timer)
  }, [search, load])

  useEffect(() => {
    if (!successMessage) return

    const t = setTimeout(() => {
      setSuccessMessage('')
    }, 2500)

    return () => clearTimeout(t)
  }, [successMessage])

  function openCreate() {
    setError('')
    setModal({
      mode: 'create',
      item: null,
    })
  }

  function openEdit(item) {
    setError('')
    setModal({
      mode: 'edit',
      item,
    })
  }

  function closeModal() {
    setModal(null)
  }

  async function save(formData) {

    setSaving(true)
    setError('')

    try {

      await onSave(
        modal.mode,
        modal.item?.id,
        formData
      )

      if (
        modal.mode === 'edit' &&
        formData.password?.trim()
      ) {
        setSuccessMessage(
          'Contraseña actualizada correctamente.'
        )
      }

      closeModal()

      load(search)

    } catch (e) {

      setError(e.message)

    } finally {

      setSaving(false)

    }
  }

  async function remove(item) {

    try {
      setError?.('')
      await onDelete(item.id)
      setConfirm(null)

      await load(search)

    } catch (e) {

      setError(e.message || 'No es posible eliminar el registro. Tiene propiedades o alquileres asociados.')

    }

    setConfirm(null)
  }

  return {

    items,
    loading,

    modal,
    confirm,
    actionConfirm,

    saving,
    error,
    setError,
    successMessage,

    openCreate,
    openEdit,
    closeModal,

    setConfirm,
    setActionConfirm,

    save,
    remove,
  }
}