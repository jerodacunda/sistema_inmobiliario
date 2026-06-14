import { api } from '../api/client'
import { CrudPage } from '../components/CrudPage'
import { useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { PropietarioForm } from '../components/propietarios/PropietarioForm'


export default function Propietarios() {
  const navigate = useNavigate()

  const columns = [
    { key: 'apellido', label: 'Apellido' },
    { key: 'nombre',   label: 'Nombre' },
    { key: 'dni',      label: 'DNI' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'email',    label: 'Email' },
    {
      key: 'ver', label: '', noSort: true,
      render: p => (
        <button
          className="btn btn-ghost btn-sm"
          style={{ whiteSpace: 'nowrap' }}
          onClick={() => navigate(`/propiedades?buscar=${encodeURIComponent(p.apellido + ' ' + p.nombre)}`)}>
          Ver propiedades →
        </button>
      )
    },
  ]

  return (
    <CrudPage
      title="Propietarios"
      fetchFn={api.getPropietarios}
      columns={columns}
      renderForm={(props) => <PropietarioForm {...props} />}
      onSave={(mode, id, data) =>
        mode === 'create' ? api.createPropietario(data) : api.updatePropietario(id, data)
      }
      onDelete={api.deletePropietario}
      searchPlaceholder="Buscar por nombre o DNI..."
      addLabel="Nuevo propietario"
    />
  )
}
