import { createContext, useContext, useState, useEffect } from 'react'
import { api } from '../api/client'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(() => {
    try { return JSON.parse(localStorage.getItem('usuario')) } catch { return null }
  })
  const [debeCambiarPassword, setDebeCambiarPassword] = useState(() => {
    const u = localStorage.getItem('usuario')
    try { return JSON.parse(u)?.debe_cambiar_password ?? false } catch { return false }
  })

  const login = async (email, password) => {
    const data = await api.login(email, password)
    localStorage.setItem('token', data.access_token)
    localStorage.setItem('usuario', JSON.stringify(data.usuario))
    setUsuario(data.usuario)
    setDebeCambiarPassword(data.usuario.debe_cambiar_password ?? false)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    setUsuario(null)
    setDebeCambiarPassword(false)
  }

  const onPasswordCambiado = (usuarioActualizado) => {
    localStorage.setItem('usuario', JSON.stringify(usuarioActualizado))
    setUsuario(usuarioActualizado)
    setDebeCambiarPassword(false)
  }

  return (
    <AuthContext.Provider value={{ usuario, login, logout, debeCambiarPassword, onPasswordCambiado }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
