import { useState, useEffect } from 'react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { CrudPage } from '../components/CrudPage'
import { ShieldCheck, User } from 'lucide-react'
import { Navigate } from 'react-router-dom'
import { UsuarioForm } from '../components/usuarios/UsuarioForm'


const columns = [
  { key: 'nombre', label: 'Nombre' },
  { key: 'email',  label: 'Email' },
  {
    key: 'rol', label: 'Rol y permisos',
    render: u => (
      <div>
        {u.rol === 'ADMIN'
          ? <span className="badge badge-accent"><ShieldCheck size={11} /> Admin</span>
          : <span className="badge badge-neutral"><User size={11} /> Empleado</span>
        }
        <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 3 }}>
          {u.rol === 'ADMIN'
            ? 'Acceso total · gestión de usuarios e índices'
            : 'Contratos · pagos · ajustes · registros'
          }
        </div>
      </div>
    )
  },
  {
    key: 'debe_cambiar_password', label: '',
    render: u => u.debe_cambiar_password
      ? <span className="badge badge-warn" title="Debe cambiar contraseña al ingresar">⚠ Temp</span>
      : null
  },
  {
    key: 'activo', label: 'Estado',
    render: u => u.activo
      ? <span className="badge badge-ok">Activo</span>
      : <span className="badge badge-danger">Inactivo</span>
  },
]

export default function Usuarios() {
  const { usuario } = useAuth()
  if (usuario?.rol !== 'ADMIN') return <Navigate to="/" replace />

  const handleSave = (mode, id, data) => {
    if (!data.password) delete data.password
    return mode === 'create' ? api.createUsuario(data) : api.updateUsuario(id, data)
  }

  return (
    <CrudPage
      title="Usuarios del sistema"
      fetchFn={api.getUsuarios}
      columns={columns}
      renderForm={(props) => <UsuarioForm {...props} />}
      onSave={handleSave}
      onDelete={(id) => api.deleteUsuario(id)}
      searchPlaceholder="Buscar usuario..."
      addLabel="Nuevo usuario"
    />
  )
}
