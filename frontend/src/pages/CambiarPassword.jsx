import { useState } from 'react'
import { api } from '../api/client'
import { useAuth } from '../context/AuthContext'
import { ConfirmModal } from '../components/modals/ConfirmModal'
import { CenteredCard } from '../components/layout/CenteredCard'


export default function CambiarPassword({ forzado = false }) {
	const { onPasswordCambiado, logout } = useAuth()
	const [form, setForm] = useState({ actual: '', nuevo: '', confirmar: '' })
	const [error, setError] = useState('')
	const [loading, setLoading] = useState(false)
	const [confirmar, setConfirmar] = useState(false)
	const [exito, setExito] = useState(false)

	const handleSubmit = (e) => {
		e.preventDefault()
		setError('')

		if (form.nuevo.length < 6) {
			setError('La nueva contraseña debe tener al menos 6 caracteres.')
			return
		}

		if (form.nuevo !== form.confirmar) {
			setError('Las contraseñas no coinciden.')
			return
		}

		setConfirmar(true)
	}

	const ejecutarCambio = async () => {
		setLoading(true)
		setError('')

		try {
			const actualizado = await api.cambiarPasswordPropia({
				password_actual: form.actual,
				password_nuevo: form.nuevo,
			})

			setForm({
				actual: '',
				nuevo: '',
				confirmar: '',
			})

			setExito(true)

			// Dar tiempo a que se vea el mensaje
			setTimeout(() => {
				onPasswordCambiado(actualizado)
			}, 1500)

		} catch (e) {
			setError(e.message)
		} finally {
			setLoading(false)
			setConfirmar(false)
		}
	}

	return (

		<CenteredCard overlay={forzado}>
			{forzado && (
				<div className="alert alert-warning"
					style={{ marginBottom: 20 }}>
					⚠️ Por seguridad, debés cambiar la contraseña antes de continuar.
				</div>
			)}
			<h3
				style={{
					fontFamily: 'var(--font-display)',
					fontSize: 22,
					fontStyle: 'italic',
					marginBottom: 20,
				}}
			>
				Cambiar contraseña
			</h3>
			{exito && (
				<div
					className="alert alert-success"
					style={{ marginBottom: 18 }}
				>
					✓ Contraseña actualizada correctamente.
				</div>
			)}
			<form onSubmit={handleSubmit}>
				<div className="form-group">
					<label>
						Contraseña actual
					</label>
					<input
						type="password"
						value={form.actual}
						required
						autoFocus
						onChange={e =>
							setForm(f => ({
								...f,
								actual:
									e.target.value
							}))
						}
					/>
				</div>
				<div className="form-group">
					<label>
						Nueva contraseña
					</label>
					<input
						type="password"
						minLength={6}
						required
						value={form.nuevo}
						onChange={e =>
							setForm(f => ({
								...f,
								nuevo:
									e.target.value
							}))
						}
					/>
				</div>
				<div className="form-group">
					<label>
						Confirmar contraseña
					</label>
					<input
						type="password"
						minLength={6}
						required
						value={form.confirmar}
						onChange={e =>
							setForm(f => ({
								...f,
								confirmar:
									e.target.value
							}))
						}
					/>
				</div>
				{error && (
					<p className="form-error">
						{error}
					</p>
				)}
				<div
					style={{
						display: 'flex',
						justifyContent: 'flex-end',
						gap: 8,
						marginTop: 20,
					}}
				>
					{forzado && (
						<button
							type="button"
							className="btn btn-ghost"
							onClick={logout}
						>
							Cerrar sesión
						</button>
					)}
					<button
						className="btn btn-primary"
						disabled={loading}
					>
						{loading
							? 'Guardando...'
							: 'Cambiar contraseña'}
					</button>
				</div>
			</form>

			{confirmar && (
				<ConfirmModal
					titulo="Confirmar cambio de contraseña"
					mensaje="¿Deseás actualizar tu contraseña?"
					confirmText="Confirmar"
					onConfirm={ejecutarCambio}
					onCancel={() =>
						setConfirmar(false)
					}
				/>
			)}

		</CenteredCard>

	)
}