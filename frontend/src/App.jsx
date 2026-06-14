import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider } from './context/ThemeContext'
import Shell from './components/Shell'
import LoginPage from './pages/LoginPage'
import CambiarPassword from './pages/CambiarPassword'
import Dashboard from './pages/Dashboard'
import Propietarios from './pages/Propietarios'
import Propiedades from './pages/Propiedades'
import Inquilinos from './pages/Inquilinos'
import Contratos from './pages/Contratos'
import AjusteMensual from './pages/AjusteMensual'
import Usuarios from './pages/Usuarios'
import Indices from './pages/Indices'

function PrivateRoute({ children }) {
  const { usuario, debeCambiarPassword } = useAuth()
  if (!usuario) return <Navigate to="/login" replace />
  if (debeCambiarPassword) return <CambiarPassword forzado />
  return children
}

function PublicRoute({ children }) {
  const { usuario } = useAuth()
  return usuario ? <Navigate to="/" replace /> : children
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
            <Route path="/" element={<PrivateRoute><Shell /></PrivateRoute>}>
              <Route index element={<Dashboard />} />
              <Route path="propietarios" element={<Propietarios />} />
              <Route path="propiedades" element={<Propiedades />} />
              <Route path="inquilinos" element={<Inquilinos />} />
              <Route path="contratos" element={<Contratos />} />
              <Route path="ajuste-mensual" element={<AjusteMensual />} />
              <Route path="usuarios" element={<Usuarios />} />
              <Route path="indices" element={<Indices />} />
              <Route path="cambiar-password" element={<CambiarPassword />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  )
}
