import { SortableHeader } from '../crud/SortableHeader'
import { ContratoRow } from './ContratoRow'
import { MESES } from '../../utils/constants'

export function ContratosTable({

    loading,
    contratos,
    contratosSorted,

    sortKey,
    sortDir,
    toggleSort,

    extendido,
    verTrimestre,

    onOpen,
    onEdit,
    onPagos,
    onHistorial,
    onDelete,

}) {

    if (loading) {

        return (
            <div className="loading-page">
                <span className="spinner spinner-dark" />
                {' '}Cargando...
            </div>
        )
    }

    if (contratos.length === 0) {

        return (
            <div className="empty-state">
                <p>No se encontraron alquileres.</p>
            </div>
        )
    }

    return (

        <table>

            <thead>

                <tr>

                    <SortableHeader
                        label="Propiedad"
                        colKey="propiedad.direccion_completa"
                        sortKey={sortKey}
                        sortDir={sortDir}
                        onSort={toggleSort}
                    />

                    <SortableHeader
                        label="Inquilino"
                        colKey="inquilino.apellido"
                        sortKey={sortKey}
                        sortDir={sortDir}
                        onSort={toggleSort}
                    />

                    <SortableHeader
                        label="Monto"
                        colKey="monto_actual"
                        sortKey={sortKey}
                        sortDir={sortDir}
                        onSort={toggleSort}
                    />

                    {!verTrimestre && (
                        <th>Al día</th>
                    )}

                    {verTrimestre && (
                        <th style={{ textAlign: 'center' }}>
                            <div
                                style={{
                                    display: 'flex',
                                    gap: 8,
                                    justifyContent: 'center',
                                    fontSize: 10
                                }}
                            >
                                {contratosSorted[0]?.meses_trimestre?.map(
                                    ({ anio, mes }) => (
                                        <span
                                            key={`${anio}-${mes}`}
                                        >
                                            {MESES[mes]?.slice(0, 3)}
                                        </span>
                                    )
                                )}
                            </div>
                        </th>
                    )}

                    <SortableHeader
                        label="actualización"
                        colKey="proximo_ajuste_anio"
                        sortKey={sortKey}
                        sortDir={sortDir}
                        onSort={toggleSort}
                    />

                    {extendido && (

                        <SortableHeader
                            label="Vigencia"
                            colKey="fecha_inicio"
                            sortKey={sortKey}
                            sortDir={sortDir}
                            onSort={toggleSort}
                        />

                    )}                    

                    {extendido && (
                        <th style={{ width: 40 }}>
                            Pago
                        </th>
                    )}

                    {extendido && (

                        <SortableHeader
                            label={
                                <span className="badge badge-ok">
                                    ●
                                </span>
                            }
                            colKey="estado"
                            sortKey={sortKey}
                            sortDir={sortDir}
                            onSort={toggleSort}
                        />

                    )}

                    <th />

                </tr>

            </thead>

            <tbody>

                {contratosSorted.map(c => (

                    <ContratoRow

                        key={c.id}

                        c={c}

                        extendido={extendido}
                        verTrimestre={verTrimestre}

                        onOpen={onOpen}
                        onEdit={onEdit}
                        onPagos={onPagos}
                        onHistorial={onHistorial}
                        onDelete={onDelete}

                    />

                ))}

            </tbody>

        </table>

    )
}