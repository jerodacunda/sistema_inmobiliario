import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api/client'
import { AlertTriangle, CheckCircle, ChevronRight } from 'lucide-react'
import { useSortedData } from '../hooks/useSortedData'
import { useUrlSearch } from '../hooks/useUrlSearch'
import { SortableHeader } from '../components/crud/SortableHeader'
import SearchBar from '../components/SearchBar'
import { PrintModal } from '../components/modals/PrintModal'
import { MESES } from '../utils/constants'
import { agruparContratosAjustes } from '../utils/agruparContratosAjustes'
import { construirPreviewAjustes } from '../utils/construirPreviewAjustes'
import { useAjusteMensualPrint } from '../hooks/useAjusteMensualPrint'
import { AjustesPrintModal } from '../components/ajusteMensual/AjustesPrintModal'
import { AjustesTable } from '../components/ajusteMensual/AjustesTable'
import { AjustesPreview } from '../components/ajusteMensual/AjustesPreview'
import { ConfirmModal } from '../components/modals/ConfirmModal'


export default function AjusteMensual() {
  const hoy = new Date()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [search, setSearch] = useUrlSearch()

  const [mes, setMes] = useState(hoy.getMonth() + 1)
  const [anio, setAnio] = useState(hoy.getFullYear())
  const [contratos, setContratos] = useState([])
  const [loading, setLoading] = useState(true)
  const [seleccionados, setSeleccionados] = useState([])
  const [todosMarcados, setTodosMarcados] = useState(false)

  const [preview, setPreview] = useState(null)  // null | {ipc, icl, fijo}
  const [confirmAplicar, setConfirmAplicar] = useState(false)
  const [aplicando, setAplicando] = useState(false)
  const [error, setError] = useState('')
  const [exito, setExito] = useState(null)


  useEffect(() => {
    const m = parseInt(searchParams.get('mes'))
    const a = parseInt(searchParams.get('anio'))
    if (m && a) {
      setMes(m)
      setAnio(a)
    }
  }, [searchParams])

  const load = useCallback(async () => {
    setLoading(true)
    setSeleccionados([])
    setTodosMarcados(false)
    setPreview(null)
    setError('')
    setExito(null)
    try {
      const data = await api.getContratosQueAjustan(anio, mes)
      setContratos(data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [anio, mes])

  useEffect(() => { load() }, [load])

  const contratosFiltrados = contratos.filter(c => {
    if (!search.trim()) return true
    const palabras = search.trim().toLowerCase().split(/\s+/)
    const texto = `${c.propiedad} ${c.inquilino}`.toLowerCase()
    return palabras.every(p => texto.includes(p))
  })

  const { sorted: contratosSorted, sortKey, sortDir, toggleSort } = useSortedData(contratosFiltrados)

  const {
    pendientes,
    aplicados,
    gruposAplicados
  } = agruparContratosAjustes(contratosSorted)

  const {
    showPrint,
    setShowPrint,
    printPendientes,
    setPrintPendientes,
    printAplicados,
    setPrintAplicados,
    ejecutarImpresion
  } = useAjusteMensualPrint({ mes, anio, pendientes, aplicados })


  const handlePreview =
    async () => {
      setError('')

      try {
        const grupos =
          await construirPreviewAjustes({
            contratos,
            seleccionados,
            anio,
            mes,
          })

        setPreview(grupos)
      }

      catch (e) {
        setError(e.message)
      }
    }

  const aplicar = async () => {
    setAplicando(true)
    setError('')
    try {
      const res = await api.aplicarAjustesMensuales(anio, mes, seleccionados)
      setExito(res.aplicados)
      setPreview(null)
      load()
    } catch (e) {
      setError(e.message)
      setPreview(null)
    } finally {
      setAplicando(false)
    }
  }

  const esIndFaltante = error.startsWith('__INDICE_FALTANTE__')
  const indFaltanteMsg = esIndFaltante ? error.replace('__INDICE_FALTANTE__', '') : ''

  return (
    <>
      <div className="page-header">
        <h2>Actualizaciones del mes</h2>
        <div className="gap-8">
          <button className="btn btn-secondary" onClick={() => setShowPrint(true)}>
            🖨️ Imprimir
          </button>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por propiedad o inquilino..."
          />
          <select
            value={mes}
            onChange={e => setMes(parseInt(e.target.value))}
            style={{ padding: '7px 12px', borderRadius: 'var(--radius)', border: '1px solid var(--border-strong)', background: 'var(--bg-card)', fontSize: 13.5 }}
          >
            {MESES.slice(1).map((m, i) => (
              <option key={i + 1} value={i + 1}>{m}</option>
            ))}
          </select>
          <input
            type="number" value={anio}
            onChange={e => setAnio(parseInt(e.target.value))}
            style={{ width: 80, padding: '7px 10px', borderRadius: 'var(--radius)', border: '1px solid var(--border-strong)', background: 'var(--bg-card)', fontSize: 13.5 }}
            min={2020} max={2040}
          />
        </div>
      </div>

      <div className="page-body">

        {/* Error general */}
        {error && !esIndFaltante && (
          <div style={{
            background: 'var(--danger-bg)', border: '1px solid #FCA5A5',
            borderRadius: 6, padding: '10px 16px', marginBottom: 16,
            fontSize: 13, color: 'var(--danger)'
          }}>
            ⚠️ {error}
          </div>
        )}

        {/* Error de índice faltante con link */}
        {esIndFaltante && (
          <div style={{
            background: 'var(--warn-bg)', border: '1px solid #FCD34D',
            borderRadius: 6, padding: '10px 16px', marginBottom: 16,
            fontSize: 13, color: 'var(--warn)',
            display: 'flex', alignItems: 'center', justifyContent: 'space-between'
          }}>
            <span>
              <AlertTriangle size={14} style={{ marginRight: 6 }} />
              Falta cargar el índice <strong>{indFaltanteMsg}</strong> para {MESES[mes]} {anio}.
            </span>
            <button className="btn btn-sm btn-secondary"
              onClick={() => navigate('/indices')}
              style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              Ir a Índices <ChevronRight size={13} />
            </button>
          </div>
        )}

        {/* Éxito */}
        {exito && (
          <div style={{
            background: 'var(--ok-bg)', border: '1px solid #6EE7B7',
            borderRadius: 6, padding: '10px 16px', marginBottom: 16,
            fontSize: 13, color: 'var(--ok)'
          }}>
            <CheckCircle size={14} style={{ marginRight: 6 }} />
            Se aplicaron {exito.length} ajuste{exito.length !== 1 ? 's' : ''} correctamente.
          </div>
        )}

        <AjustesPreview
          preview={preview}
          mes={mes}
          anio={anio}
          aplicando={aplicando}
          seleccionadosCount={seleccionados.length}
          onCancelar={() => setPreview(null)}
          onAplicar={() => setConfirmAplicar(true)}
        />

        <AjustesTable
          loading={loading}
          contratos={contratosSorted}
          pendientes={pendientes}
          aplicados={aplicados}
          gruposAplicados={gruposAplicados}
          seleccionados={seleccionados}
          setSeleccionados={setSeleccionados}
          todosMarcados={todosMarcados}
          setTodosMarcados={setTodosMarcados}
          preview={preview}
          sortKey={sortKey}
          sortDir={sortDir}
          toggleSort={toggleSort}
          onConstruirPreview={handlePreview}
        />

        <AjustesPrintModal
          open={showPrint}
          onClose={() => setShowPrint(false)}
          printPendientes={printPendientes}
          setPrintPendientes={setPrintPendientes}
          printAplicados={printAplicados}
          setPrintAplicados={setPrintAplicados}
          pendientes={pendientes}
          aplicados={aplicados}
          onPrint={ejecutarImpresion}
        />

      </div>
      {confirmAplicar && (
        <ConfirmModal
          titulo="Aplicar actualizaciones"
          mensaje={`¿Confirmás aplicar ${seleccionados.length} actualizaci${seleccionados.length !== 1 ? 'ones' : 'ón'}? Esta acción actualizará los montos de los contratos seleccionados.`}
          confirmText="Aplicar"
          variante="primary"
          onConfirm={() => {
            setConfirmAplicar(false)
            aplicar()
          }}
          onCancel={() => setConfirmAplicar(false)}
        />
      )}
    </>
  )
}