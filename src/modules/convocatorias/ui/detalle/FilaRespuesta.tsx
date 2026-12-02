import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { estaConfirmada } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import type { Puesto } from '@/modules/convocatorias/domain/Puesto.ts'
import { Boton } from '@/shared/ui/Boton.tsx'
import { formatearFechaYHora } from '@/shared/ui/formatearFechaYHora.ts'
import { iniciales } from '@/shared/ui/iniciales.ts'
import { ChipPuesto } from '../puestos/ChipPuesto.tsx'

/** El puesto de quien confirmó y, si todavía no tiene, cómo dárselo (RF-14). */
export interface PuestoDeLaFila {
  readonly puesto: Puesto | null
  /** Sin esto no hay botón: el turno ya pasó o ya tiene puesto. */
  readonly alAsignar?: () => void
}

interface FilaRespuestaProps {
  readonly respuesta: Disponibilidad
  /** Sin esto la fila no habla de puestos: no cargaron o la persona canceló. */
  readonly puesto?: PuestoDeLaFila
}

/** Un voluntario que respondió. Si canceló, también dice por qué. */
export function FilaRespuesta({ respuesta, puesto }: FilaRespuestaProps) {
  const { voluntario, motivoCancelacion, respondidaEn } = respuesta
  const va = estaConfirmada(respuesta)

  return (
    <li className="flex gap-3 border-b border-hairline px-4 py-3 last:border-b-0">
      <span
        aria-hidden="true"
        className={`flex size-10 shrink-0 items-center justify-center rounded-md text-label font-medium ${va ? 'bg-primary-soft text-primary' : 'bg-surface-subtle text-ink-secondary'}`}
      >
        {iniciales(voluntario.nombreCompleto)}
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-col">
          <p className="text-body font-semibold text-ink">{voluntario.nombreCompleto}</p>
          {!va && (
            <p className="text-body wrap-break-word text-ink-secondary">
              {motivoCancelacion ?? 'No dijo el motivo.'}
            </p>
          )}
          <p className="text-label text-ink-muted">
            {va ? 'Confirmó' : 'Canceló'} el {formatearFechaYHora(respondidaEn)}
          </p>
        </div>
        {puesto && (
          // El botón va al lado del puesto, no del nombre: así el nombre y la fecha no se parten.
          <div className="flex flex-wrap items-center justify-between gap-2">
            <ChipPuesto puesto={puesto.puesto} />
            {puesto.alAsignar && (
              <Boton
                variante="secundario"
                onClick={puesto.alAsignar}
                aria-label={`Asignar puesto a ${voluntario.nombreCompleto}`}
                className="px-5"
              >
                Asignar
              </Boton>
            )}
          </div>
        )}
      </div>
    </li>
  )
}
