import { api } from '../api/client'
import { CrudPage } from '../components/CrudPage'
import { useNavigate } from 'react-router-dom'
import { InquilinoForm } from '../components/inquilinos/InquilinoForm'


export default function Inquilinos() {
  const navigate = useNavigate()

  const columns = [
    { key: 'apellido', label: 'Apellido' },
    { key: 'nombre',   label: 'Nombre' },
    { key: 'dni',      label: 'DNI' },
    { key: 'telefono', label: 'Teléfono' },
    { key: 'email',    label: 'Email' },
    {
      key: 'ver', label: '', noSort: true,
      render: i => (
        <button
          className="btn btn-ghost btn-sm"
          style={{ whiteSpace: 'nowrap' }}
          onClick={() => navigate(`/contratos?buscar=${encodeURIComponent(i.apellido + ' ' + i.nombre)}`)}>
          Ver alquiler →
        </button>
      )
    },
  ]

  return (
    <CrudPage
      title="Inquilinos"
      fetchFn={api.getInquilinos}
      columns={columns}
      renderForm={(props) => <InquilinoForm {...props} />}
      onSave={(mode, id, data) =>
        mode === 'create' ? api.createInquilino(data) : api.updateInquilino(id, data)
      }
      onDelete={api.deleteInquilino}
      searchPlaceholder="Buscar por nombre o DNI..."
      addLabel="Nuevo inquilino"
    />
  )
}
