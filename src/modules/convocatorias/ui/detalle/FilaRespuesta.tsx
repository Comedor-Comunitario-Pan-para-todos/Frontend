import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { estaConfirmada } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { formatearFechaYHora } from '@/shared/ui/formatearFechaYHora.ts'
import { iniciales } from '@/shared/ui/iniciales.ts'

/** Un voluntario que respondió. Si canceló, también dice por qué. */
export function FilaRespuesta({ respuesta }: { readonly respuesta: Disponibilidad }) {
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
      <div className="flex min-w-0 flex-col">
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
    </li>
  )
}
