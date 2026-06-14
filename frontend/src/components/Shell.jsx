import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, Users, House, UserRoundCheck, UserRound, KeyRound,
  FileText, LogOut, Settings, TrendingUp, CalendarCheck,
  Sun, Moon, MoreVertical, PanelLeftClose, PanelLeftOpen,
} from 'lucide-react'
import { useTheme } from '../context/ThemeContext'
import { useState, useRef, useEffect } from 'react'
import { ConfirmModal } from './modals/ConfirmModal'
import { branding } from '../config/branding'

export default function Shell() {
  const { usuario, logout } = useAuth()
  const { dark, toggle } = useTheme()
  const navigate = useNavigate()
  const [confirmLogout, setConfirmLogout] = useState(false)
  const [menuUsuario, setMenuUsuario] = useState(false)
  const menuRef = useRef(null)
  const [collapsed, setCollapsed] = useState(
    () => localStorage.getItem('sidebarCollapsed') === 'true'
  )

  useEffect(() => {
    localStorage.setItem('sidebarCollapsed', collapsed)
  }, [collapsed])

  const handleLogout = () => { logout(); navigate('/login') }

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuUsuario(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)

    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  const initials = usuario
    ? usuario.nombre.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : '?'

  return (
    <div className="app-shell">
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''}`}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            padding: '12px 16px 0 16px'
          }}
        >
          <button
            onClick={toggle}
            className="btn btn-ghost"
            title={dark ? 'Modo claro' : 'Modo oscuro'}
            style={{
              padding: 6,
              minWidth: 'unset'
            }}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => setCollapsed(v => !v)}
            className="btn btn-ghost"
            title={collapsed ? 'Expandir menú' : 'Contraer menú'}
            style={{
              padding: 6,
              minWidth: 'unset'
            }}
          >
            {collapsed
              ? <PanelLeftOpen size={18} />
              : <PanelLeftClose size={18} />
            }
          </button>          
        </div>
        <div className="sidebar-logo">
          <div className="brand-logo">
            <div className="brand-brokers">{branding.companyShort}</div>
            <div className="brand-divider" />
            <div className="brand-inmobiliario">{branding.companySub}</div>
          </div>

          <span>Sistema interno</span>
        </div>

        <nav className="sidebar-nav">
          <div
            className={`nav-section ${collapsed ? 'collapsed' : ''
              }`}
          >
            {!collapsed && 'Principal'}
          </div>

          <NavLink to="/" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <LayoutDashboard size={16} /> {!collapsed && <span>Inicio</span>}
          </NavLink>

          <NavLink to="/contratos" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <FileText size={16} /> {!collapsed && <span>Alquileres</span>}
          </NavLink>

          <NavLink to="/ajuste-mensual" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <CalendarCheck size={16} /> {!collapsed && <span>Actualizaciones</span>}
          </NavLink>

          <div
            className={`nav-section ${collapsed ? 'collapsed' : ''
              }`}
          >
            {!collapsed && 'Registros'}
          </div>

          <NavLink to="/propietarios" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <UserRound size={16} /> {!collapsed && <span>Propietarios</span>}
          </NavLink>

          <NavLink to="/propiedades" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <House size={16} /> {!collapsed && <span>Propiedades</span>}
          </NavLink>

          <NavLink to="/inquilinos" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <KeyRound size={16} /> {!collapsed && <span>Inquilinos</span>}
          </NavLink>

          <NavLink to="/indices" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            <TrendingUp size={16} /> {!collapsed && <span>Índices</span>}
          </NavLink>

          {usuario?.rol === 'ADMIN' && (
            <>
              <div
                className={`nav-section ${collapsed ? 'collapsed' : ''
                  }`}
              >
                {!collapsed && 'Administración'}
              </div>
              <NavLink to="/usuarios" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
                <Users size={16} /> {!collapsed && <span>Usuarios</span>}
              </NavLink>
            </>
          )}
        </nav>

        <div className="sidebar-footer">
          <div
            className="sidebar-user"
            style={{
              justifyContent: 'space-between',
              alignItems: 'center',
              position: 'relative'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10
              }}
            >
              <div className="sidebar-avatar">{initials}</div>

              <div className="sidebar-user-info">
                <strong>{usuario?.nombre}</strong>
                <small>
                  {usuario?.rol === 'ADMIN'
                    ? 'Administrador'
                    : 'Empleado'}
                </small>
              </div>
            </div>

            <div ref={menuRef}>
              <button
                className="btn btn-ghost"
                style={{
                  padding: 4,
                  minWidth: 'unset'
                }}
                onClick={() => setMenuUsuario(v => !v)}
              >
                <MoreVertical size={18} />
              </button>

              {menuUsuario && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: 'calc(100% + 8px)',
                    right: 0,
                    background: 'var(--bg-card)',
                    border: '1px solid var(--border)',
                    borderRadius: 8,
                    minWidth: 220,
                    boxShadow: 'var(--shadow-lg)',
                    overflow: 'hidden',
                    zIndex: 1000
                  }}
                >
                  <button
                    className="nav-link"
                    style={{
                      width: '100%',
                      borderRadius: 0
                    }}
                    onClick={() => {
                      setMenuUsuario(false)
                      navigate('/cambiar-password')
                    }}
                  >
                    <Settings size={16} />
                    Cambiar contraseña
                  </button>

                  <button
                    className="nav-link"
                    style={{
                      width: '100%',
                      borderRadius: 0
                    }}
                    onClick={() => {
                      setMenuUsuario(false)
                      setConfirmLogout(true)
                    }}
                  >
                    <LogOut size={16} />
                    Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>

      {confirmLogout && (
        <ConfirmModal
          titulo="Cerrar sesión"
          mensaje="¿Deseás cerrar la sesión actual?"
          variante="primary"
          onCancel={() => setConfirmLogout(false)}
          onConfirm={() => {
            setConfirmLogout(false)
            handleLogout()
          }}
        />
      )}
    </div>
  )
}
