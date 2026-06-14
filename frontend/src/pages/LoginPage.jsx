import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'
import { CenteredCard } from '../components/layout/CenteredCard'
import { branding } from '../config/branding'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email, password)
      navigate('/')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <CenteredCard
      maxWidth={420}
      padding={40}
    >
      <h3
        style={{
          fontFamily: 'var(--font-display)',
          textAlign: 'center',
          fontSize: 22,
          fontStyle: 'italic',
          marginBottom: 20,
        }}
      >
        {branding.loginTitle
          .split(' ')
          .slice(0, -1)
          .join(' ')
        }
        <br />
        {
          branding.loginTitle
            .split(' ')
            .slice(-1)
        }
      </h3>

      <p
        style={{
          textAlign: 'center',
          color: 'var(--text-2)',
          marginBottom: 28,
        }}
      >
        Ingresá tus credenciales para continuar
      </p>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            required
            autoFocus
            value={email}
            placeholder={branding.emailPlaceholder}
            onChange={e =>
              setEmail(
                e.target.value
              )
            }
          />
        </div>

        <div className="form-group">
          <label>Contraseña</label>
          <input
            type="password"
            required
            value={password}
            placeholder="••••••••"
            onChange={e =>
              setPassword(
                e.target.value
              )
            }
          />
        </div>

        {error && (
          <div className="alert-row danger">
            <div className="alert-row-main">
              <strong>
                Error al iniciar sesión
              </strong>
              <small>
                {error}
              </small>
            </div>
          </div>
        )}

        <button
          className="btn btn-primary"
          disabled={loading}
          style={{
            width: '100%',
            justifyContent: 'center',
            marginTop: 20,
          }}
        >

          {loading
            ? <><span className="spinner" /> Ingresando...</>
            : 'Ingresar'}
        </button>
      </form>

    </CenteredCard>

  )
}
