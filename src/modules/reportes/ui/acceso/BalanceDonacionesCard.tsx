import { ChevronRight, Scale } from 'lucide-react'
import { Link } from 'react-router'

/** Entrada al balance de donaciones desde Reportes (RF-17). */
export function BalanceDonacionesCard() {
  return (
    <Link
      to="/reportes/balance"
      className="flex items-center gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card transition duration-150 ease-press hover:bg-surface-hover active:translate-y-px active:scale-99"
    >
      <span className="flex size-12 shrink-0 rounded-md bg-primary-soft">
        <Scale aria-hidden="true" className="m-auto size-6 text-primary" />
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-title font-semibold text-ink">Balance de donaciones</span>
        <span className="text-body text-ink-secondary">
          Lo recibido, lo usado en cocina y lo descartado, mes a mes.
        </span>
      </span>
      <ChevronRight aria-hidden="true" className="size-6 shrink-0 text-ink-muted" />
    </Link>
  )
}
