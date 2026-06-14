import { useState, useEffect, useCallback } from 'react'
import { api } from '../api/client'
import { Modal } from '../components/modals/Modal'
import { ConfirmModal } from '../components/modals/ConfirmModal'
import { Search, Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSortedData } from '../hooks/useSortedData'
import SearchBar from '../components/SearchBar'
import { useUrlSearch } from '../hooks/useUrlSearch'
import { useModalManager } from '../hooks/useModalManager'
import { PropiedadDetalleModal } from '../components/propiedades/PropiedadDetalleModal'
import { PropiedadForm } from '../components/propiedades/PropiedadForm'
import { PropiedadesTable } from '../components/propiedades/PropiedadesTable'



export default function Propiedades() {
  const [propiedades, setPropiedades] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useUrlSearch()
  const [filtroEstado, setFiltroEstado] = useState('')
  const workflowModal = useModalManager()
  const propiedadModal = useModalManager()

  const [confirm, setConfirm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [actionConfirm, setActionConfirm] = useState(null)
  const [loadingPropiedad, setLoadingPropiedad] = useState(false)

  const navigate = useNavigate()

  const {
    sorted,
    sortKey,
    sortDir,
    toggleSort
  } = useSortedData(propiedades)

  const load = useCallback(async () => {
    setLoading(true)

    try {
      const params = new URLSearchParams()

      if (search)
        params.set('buscar', search)

      if (filtroEstado)
        params.set(
          'filtro_estado',
          filtroEstado
        )

      const qs = params.toString()

      const data =
        await api.getPropiedades(
          qs ? `?${qs}` : ''
        )

      setPropiedades(data)

    } catch (e) {

      console.error(e)

    } finally {

      setLoading(false)

    }
  }, [search, filtroEstado])

  useEffect(() => {
    const t = setTimeout(load, 300)

    return () =>
      clearTimeout(t)

  }, [load])

  const handleSave = async (formData) => {

    setSaving(true)
    setError('')

    try {

      const workflow =
        workflowModal.modal

      if (
        workflow?.type === 'create'
      ) {

        await api.createPropiedad(
          formData
        )

      } else {

        await api.updatePropiedad(
          workflow.data.id,
          formData
        )

      }

      workflowModal.close()

      load()

    } catch (e) {

      setError(e.message)

    } finally {

      setSaving(false)

    }
  }

  const handleDelete = async (item) => {
    try {
      setError('')

      await api.deletePropiedad(
        item.id
      )

      setConfirm(null)
      load()

    } catch (e) {

      setError(
        e.message ||
        'No se pudo eliminar la propiedad.'
      )

      setConfirm(null)
    }
  }

  const abrirDetallePropiedad = async (id) => {

    setLoadingPropiedad(true)

    try {

      const detalle =
        await api.getPropiedad(id)

      propiedadModal.open(
        'detalle',
        detalle
      )

    } catch (e) {

      console.error(e)

    } finally {

      setLoadingPropiedad(false)

    }
  }

  return (
    <>
      <div className="page-header">
        <h2>Propiedades</h2>
        <div className="gap-8">
          {/* Filtro de estado */}
          <select
            value={filtroEstado}
            onChange={e => setFiltroEstado(e.target.value)}
            style={{ padding: '7px 12px', borderRadius: 'var(--radius)', border: '1.5px solid var(--border-strong)', background: 'var(--bg-card)', fontSize: 13.5, color: 'var(--text)', cursor: 'pointer' }}
          >
            <option value="">Todos los estados</option>
            <option value="DISPONIBLE">Disponibles</option>
            <option value="EN_VENTA">En venta</option>
            <option value="EN_CONTRATO">En contrato de alquiler</option>
          </select>

          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por direccion o propietario..."
          />

          <button className="btn btn-primary" onClick={() => {

            setError('')

            workflowModal.open(
              'create',
              {
                data: null
              }
            )

          }}>
            <Plus size={15} /> Nueva propiedad
          </button>
        </div>
      </div>

      <div className="page-body">

        {error && (
          <div className="alert-row danger" style={{ marginBottom: 16 }}>
            <div className="alert-row-main">
              {error}
            </div>
          </div>
        )}

        <div className="card">
          <PropiedadesTable
            loading={loading}
            propiedades={propiedades}
            sorted={sorted}
            sortKey={sortKey}
            sortDir={sortDir}
            toggleSort={toggleSort}
            onDetalle={abrirDetallePropiedad}
            onEditar={(p) => {
              setError('')
              workflowModal.open(
                'edit',
                { data: p }
              )
            }}
            onEliminar={(p) =>
              setConfirm(p)
            }
          />
        </div>
      </div>

      {workflowModal.modal && (

        <Modal
          title={
            workflowModal.is('create')
              ? 'Nueva propiedad'
              : 'Editar propiedad'
          }
          onClose={workflowModal.close}
          large
        >

          <PropiedadForm
            item={
              workflowModal.modal.data
            }
            onSave={handleSave}
            onCancel={workflowModal.close}
            saving={saving}
            error={error}
            setError={setError}
            onNeedConfirm={setActionConfirm}
          />

        </Modal>
      )}

      {actionConfirm && (

        <ConfirmModal

          titulo={
            actionConfirm.titulo
          }

          mensaje={
            actionConfirm.mensaje
          }

          variante={
            actionConfirm.variante
          }

          onCancel={() =>
            setActionConfirm(null)
          }

          onConfirm={() => {

            actionConfirm.onConfirm()

            setActionConfirm(null)

          }}

        />

      )}

      {propiedadModal.modal && (
        <PropiedadDetalleModal
          propiedad={propiedadModal.modal}

          onClose={propiedadModal.close}

          onEdit={() => {
            propiedadModal.close()
            workflowModal.open(
              'edit',
              {
                data: propiedadModal.modal
              }
            )
          }}

          onDelete={() => {
            propiedadModal.close()
            setConfirm(propiedadModal.modal)
          }}

          onVerContrato={() => {
            navigate(
              `/contratos?buscar=${encodeURIComponent(
                propiedadModal.modal.direccion_completa
              )}`
            )
          }}
        />
      )}

      {confirm && (
        <ConfirmModal
          titulo="Eliminar propiedad"
          mensaje="¿Confirmas que querés eliminar esta propiedad? Esta acción no se puede deshacer."
          confirmText="Eliminar"
          variante="danger"
          onConfirm={() =>
            handleDelete(confirm)
          }
          onCancel={() =>
            setConfirm(null)
          }
        />
      )}
    </>
  )
}
