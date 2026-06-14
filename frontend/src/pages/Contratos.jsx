import { useState, useEffect, useCallback } from 'react'
import { api } from '../api/client'
import { Modal } from '../components/modals/Modal'
import { ConfirmModal } from '../components/modals/ConfirmModal'
import { Plus } from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { useSortedData } from '../hooks/useSortedData'
import SearchBar from '../components/SearchBar'
import { useUrlSearch } from '../hooks/useUrlSearch'
import { useModalManager } from '../hooks/useModalManager'
import { PagosModal } from '../components/contratos/PagosModal'
import { HistorialModal } from '../components/contratos/HistorialModal'
import { ContratoDetalleModal } from '../components/contratos/ContratoDetalleModal'
import { ContratoForm } from '../components/contratos/ContratoForm'
import { ContratosTable } from '../components/contratos/ContratosTable'
import { AjusteForm } from '../components/contratos/AjusteForm'


export default function Contratos() {
  const [contratos, setContratos] = useState([])
  const [loading, setLoading] = useState(true)
  const [soloActivos, setSoloActivos] = useState(true)
  const workflowModal = useModalManager()
  const pagosModal = useModalManager()
  const detalleModal = useModalManager()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()
  const [confirm, setConfirm] = useState(null)
  const [search, setSearch] = useUrlSearch()
  const [extendido, setExtendido] = useState(false)
  const [verTrimestre, setVerTrimestre] = useState(false)
  const [contratoARenovar, setContratoARenovar] = useState(null)

  const { sorted: contratosSorted, sortKey, sortDir, toggleSort } = useSortedData(contratos)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (soloActivos) params.set('solo_activos', 'true')
      if (search) params.set('buscar', search)
      const data = await api.getContratos(params.toString())
      setContratos(data)
    } catch (e) { console.error(e) }
    finally { setLoading(false) }
  }, [search, soloActivos])

  useEffect(() => {
    const t = setTimeout(load, 300)
    return () => clearTimeout(t)
  }, [load])

  const handleSave = async (formData) => {

    setSaving(true)
    setError('')

    try {

      const workflow =
        workflowModal.modal

      if (workflow?.type === 'create') {
        await api.createContrato(
          formData
        )

        if (contratoARenovar) {

          const contratoAnterior = contratoARenovar
          setContratoARenovar(null)
          workflowModal.close()

          setConfirm({

            titulo:
              'Contrato renovado',
            mensaje:
              'El nuevo contrato fue creado correctamente. ¿Deseás finalizar el contrato anterior?',

            onConfirm: async () => {

              try {

                await api.updateContrato(
                  contratoAnterior.id,
                  { estado: 'FINALIZADO' }
                )

                setConfirm(null)

                load()

              } catch (e) {

                setError(e.message)

              }

            }

          })

          load()

          return
        }

      }

      else if (workflow?.type === 'edit') {
        await api.updateContrato(
          workflow.data.id,
          formData
        )
      }

      else if (workflow?.type === 'ajuste') {
        await api.createAjuste(
          workflow.data.id,
          formData
        )
      }

      workflowModal.close()
      load()
    }

    catch (e) {
      setError(e.message)
    }

    finally {

      setSaving(
        false
      )

    }

  }
  const handleRenovar = (contrato) => {

    workflowModal.close()

    setContratoARenovar(contrato)

    workflowModal.open(
      'create',
      {
        data: {
          ...contrato,

          fecha_inicio: '',

          estado: undefined,

          monto_inicial: contrato.monto_actual,

          id_propiedad: contrato.id_propiedad,
          id_inquilino: contrato.id_inquilino,

          contrato_anterior_id: contrato.id
        }
      }
    )
  }

  return (
    <>
      <div className="page-header">
        <h2>Alquileres</h2>
        <div className="gap-8">
          <label className="gap-8" style={{ fontSize: 13, color: 'var(--text-2)', cursor: 'pointer' }}>
            <input type="checkbox" checked={soloActivos} onChange={e => setSoloActivos(e.target.checked)} />
            Solo activos
          </label>
          <label className="gap-8" style={{ fontSize: 13, color: 'var(--text-2)', cursor: 'pointer' }}>
            <input type="checkbox" checked={extendido} onChange={e => setExtendido(e.target.checked)} />
            Ver detalles
          </label>
          <label
            className="gap-8"
            style={{
              fontSize: 13,
              color: 'var(--text-2)',
              cursor: 'pointer'
            }}
          >
            <input
              type="checkbox"
              checked={verTrimestre}
              onChange={e =>
                setVerTrimestre(e.target.checked)
              }
            />

            Ver trimestre
          </label>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Buscar por propiedad o inquilino..."
          />
          <button className="btn btn-primary" onClick={() => { setError(''); workflowModal.open('create') }}>
            <Plus size={15} /> Nuevo alquiler
          </button>
        </div>
      </div>

      <div className="page-body">
        <div className="card">
          <div className="table-wrap">

            <ContratosTable
              loading={loading}
              contratos={contratos}
              contratosSorted={contratosSorted}
              sortKey={sortKey}
              sortDir={sortDir}
              toggleSort={toggleSort}
              extendido={extendido}
              verTrimestre={verTrimestre}
              onOpen={c =>
                detalleModal.open('detalle', c)
              }
              onEdit={c =>
                workflowModal.open('edit', { data: c })
              }
              onPagos={c =>
                pagosModal.open('pagos', c)
              }
              onHistorial={c =>
                workflowModal.open('historial', { data: c })
              }
              onDelete={(c) =>
                setConfirm({
                  titulo:
                    'Eliminar contrato',
                  mensaje:
                    `¿Eliminar permanentemente el contrato de ${c.propiedad.direccion_completa
                    }? Se borrarán todos los pagos y ajustes asociados. Esta acción no se puede deshacer.`,
                  onConfirm:
                    async () => {
                      try {
                        await api.deleteContrato(c.id)
                        setConfirm(null)
                        load()
                      }
                      catch (e) {
                        alert(e.message)
                      }
                    }
                })
              }
            />
          </div>
        </div>
      </div>

      {workflowModal.is('create') && (
        <Modal title="Nuevo alquiler" onClose={() => workflowModal.close()} large>
          <ContratoForm
            mode="create"
            item={workflowModal.modal.data || null}
            onSave={handleSave}
            onCancel={() => {
              setContratoARenovar(null)
              workflowModal.close()
            }}
            saving={saving}
            error={error}
            setError={setError}
            onRenovar={handleRenovar} />
        </Modal>
      )}

      {workflowModal.is('edit') && (
        <Modal title="Editar alquiler" onClose={() => workflowModal.close()} >

          <ContratoForm
            mode="edit"
            item={workflowModal.modal.data}
            onSave={handleSave}
            onCancel={() => {
              setContratoARenovar(null)
              workflowModal.close()
            }}
            saving={saving}
            error={error}
            setError={setError}
            onNeedConfirm={c => setConfirm(c)}
            onRenovar={handleRenovar}
          />

        </Modal>
      )}

      {workflowModal.is('ajuste') && (
        <Modal title="Aplicar actualización" onClose={() => workflowModal.close()}>
          <AjusteForm contrato={workflowModal.modal.data} onSave={handleSave} onCancel={() => workflowModal.close()} saving={saving} error={error} mesInicial={workflowModal.modal.mesInicial} anioInicial={workflowModal.modal.anioInicial} />
        </Modal>
      )}

      {pagosModal.modal && (
        <PagosModal
          contrato={pagosModal.modal}
          onClose={() => pagosModal.close()}
          onRegistrarAjuste={(c, mes, anio) => {
            pagosModal.close()
            setError('')
            workflowModal.open(
              'ajuste',
              { data: c, mesInicial: mes, anioInicial: anio }
            )
          }}
          onPagoActualizado={load} />
      )}

      {workflowModal.is('historial') && (
        <HistorialModal contrato={workflowModal.modal.data} onClose={() => workflowModal.close()} onAjusteDeshecho={load} />
      )}

      {detalleModal.modal && (
        <ContratoDetalleModal
          contrato={detalleModal.modal}
          onClose={detalleModal.close}

          onEdit={() => {
            detalleModal.close()

            workflowModal.open(
              'edit',
              {
                data: detalleModal.modal
              }
            )
          }}

          onVerPagos={() => {
            detalleModal.close()

            pagosModal.open(
              'pagos',
              detalleModal.modal
            )
          }}
        />
      )}

      {confirm && (
        <ConfirmModal
          titulo={confirm.titulo}
          mensaje={confirm.mensaje}
          variante={confirm.variante || 'danger'}
          onConfirm={() => { confirm.onConfirm(); setConfirm(null) }}
          onCancel={() => setConfirm(null)}
        />
      )}
    </>
  )
}
