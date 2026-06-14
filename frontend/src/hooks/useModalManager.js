import { useState } from 'react'

export function useModalManager() {
  const [modal, setModal] = useState(null)

  function open(type, payload = {}) {
    setModal({
      type,
      ...payload,
    })
  }

  function close() {
    setModal(null)
  }

  function is(type) {
    return modal?.type === type
  }

  return {
    modal,
    open,
    close,
    is,
    setModal, 
  }
}