import { CalendarClock, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'

/** Entrada a la retención de datos desde Reportes. */
export function RetencionCard() {
  return (
    <Link
      to="/reportes/retencion"
      className="flex items-center gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card transition duration-150 ease-press hover:bg-surface-hover active:translate-y-px active:scale-99"
    >
      <span className="flex size-12 shrink-0 rounded-md bg-primary-soft">
        <CalendarClock aria-hidden="true" className="m-auto size-6 text-primary" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-title font-semibold text-ink">Retención de datos</span>
        <span className="text-body text-ink-secondary">
          Cuánto tiempo se guardan los datos de quienes dejan de venir al comedor.
        </span>
      </span>
      <ChevronRight aria-hidden="true" className="size-6 shrink-0 text-ink-muted" />
    </Link>
  )
}
