const BASE = '/api'

function getToken() {
  return localStorage.getItem('token')
}

async function request(method, path, body) {
  const headers = { 'Content-Type': 'application/json' }
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (res.status === 401) {
    localStorage.removeItem('token')
    localStorage.removeItem('usuario')
    window.location.href = '/login'
    return
  }

  const data = await res.json().catch(() => ({}))

  if (!res.ok) {
    throw new Error(data.detail || `Error ${res.status}`)
  }

  return data
}

const get  = (path)        => request('GET',    path)
const post = (path, body)  => request('POST',   path, body)
const patch= (path, body)  => request('PATCH',  path, body)
const del  = (path)        => request('DELETE', path)

// ── Auth ──────────────────────────────────────────────────────
export const api = {
  login: async (email, password) => {
    const form = new URLSearchParams({ username: email, password })
    const res = await fetch(`${BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: form,
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.detail || 'Error al iniciar sesión')
    return data
  },

  me: () => get('/auth/me'),

  // ── Usuarios ────────────────────────────────────────────────
  getUsuarios:    ()         => get('/auth/usuarios'),
  createUsuario:  (body)     => post('/auth/usuarios', body),
  updateUsuario:  (id, body) => patch(`/auth/usuarios/${id}`, body),
  cambiarPasswordPropia: (data) => post('/auth/cambiar-password', data),
  deleteUsuario: (id) => del(`/auth/usuarios/${id}`),

  // ── Propietarios ────────────────────────────────────────────
  getPropietarios: (buscar) => get(`/propietarios${buscar ? `?buscar=${encodeURIComponent(buscar)}` : ''}`),
  createPropietario:(body)  => post('/propietarios', body),
  updatePropietario:(id, b) => patch(`/propietarios/${id}`, b),
  deletePropietario:(id)    => del(`/propietarios/${id}`),

  // ── Propiedades ─────────────────────────────────────────────
  getPropiedades: (qs)      => get(`/propiedades${qs || ''}`),
  getPropiedad: (id) => get(`/propiedades/${id}`),
  createPropiedad:(body)    => post('/propiedades', body),
  updatePropiedad:(id, b)   => patch(`/propiedades/${id}`, b),
  deletePropiedad:(id)      => del(`/propiedades/${id}`),

  // ── Inquilinos ──────────────────────────────────────────────
  getInquilinos:  (buscar)  => get(`/inquilinos${buscar ? `?buscar=${encodeURIComponent(buscar)}` : ''}`),
  createInquilino:(body)    => post('/inquilinos', body),
  updateInquilino:(id, b)   => patch(`/inquilinos/${id}`, b),
  deleteInquilino:(id)      => del(`/inquilinos/${id}`),

  // ── Contratos ───────────────────────────────────────────────
  getContratos:  (params)   => get(`/contratos${params ? `?${params}` : ''}`),
  createContrato:(body)     => post('/contratos', body),
  updateContrato:(id, b)    => patch(`/contratos/${id}`, b),
  getContrato:   (id)       => get(`/contratos/${id}`),
  deleteContrato: (id) => del(`/contratos/${id}`),
  getImpagos: (anio, mes) => get(`/contratos/impagos?anio=${anio}&mes=${mes}`),
  getDashboard:  ()         => get('/contratos/dashboard'),

  // ── Pagos ─────────────────────────────────────────────────
  getPagos:     (id)         => get(`/contratos/${id}/pagos`),
  updatePago:   (id, pagoId, body) => patch(`/contratos/${id}/pagos/${pagoId}`, body),

  // Índices
  getIndices:       ()           => get('/indices'),
  getIndiceVigente: ()           => get('/indices/vigente'),
  getIndicePorMes:  (anio, mes)  => get(`/indices/mes?anio=${anio}&mes=${mes}`),
  setIndice:        (body)       => post('/indices', body),
  editarIndice: (id, body) => patch(`/indices/${id}`, body),
  calcularIndiceEfectivo: (anio, mes, tipo, frecuencia) =>
    get(`/indices/efectivo?anio=${anio}&mes=${mes}&tipo=${tipo}&frecuencia=${frecuencia}`),
  getIndiceAjuste: (id, mes, anio)    => {
    const params = mes && anio ? `?mes=${mes}&anio=${anio}` : ''
    return get(`/contratos/${id}/indice-ajuste${params}`)
  },
  calcularIndicesEfectivos: (anio, mes, items) =>
    post(`/indices/efectivos-mes?anio=${anio}&mes=${mes}`, items),

  // ── Ajustes ─────────────────────────────────────────────────
  getAjustes:    (id)       => get(`/contratos/${id}/ajustes`),
  createAjuste:  (id, body) => post(`/contratos/${id}/ajustes`, body),
  deshacerAjuste: (contratoId, ajusteId) => del(`/contratos/${contratoId}/ajustes/${ajusteId}`),

  getContratosQueAjustan: (anio, mes) => get(`/contratos/ajuste-mensual/${anio}/${mes}`),
  aplicarAjustesMensuales: (anio, mes, ids) => post(`/contratos/ajuste-mensual/${anio}/${mes}/aplicar`, { ids }),
}
