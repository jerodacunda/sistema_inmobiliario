import { CheckCircle } from 'lucide-react'
import { MesAjusteRow } from './MesAjusteRow'

export function EstadoAjustesCard({
  resumen,
  navigate
}) {

  return (
    <div className="card">

      <div className="card-header">
        <h3>
          Estado de actualizaciones
        </h3>
      </div>

      <div className="card-body">

        {resumen?.every(
          m => m.total === 0
        ) ? (

          <div className="empty-state">
            <CheckCircle size={28}/>
            <p>
              Sin actualizaciones
            </p>
          </div>

        ) : (

          resumen?.map(info => (
            <MesAjusteRow
              key={`${info.anio}-${info.mes}`}
              info={info}
              onClick={() =>
                navigate(
                  `/ajuste-mensual?mes=${info.mes}&anio=${info.anio}`
                )
              }
            />
          ))

        )}

      </div>
    </div>
  )
}