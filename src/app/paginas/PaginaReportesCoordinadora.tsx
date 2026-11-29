import { ChartColumn } from 'lucide-react'
import { RetencionCard } from '@/modules/retencion/ui/acceso/RetencionCard.tsx'

/** Reportes de la Coordinadora: la retención de datos (RF-22). Sus informes llegan con RF-16 y RF-17. */
export function PaginaReportesCoordinadora() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-heading font-semibold text-ink">Reportes</h1>
        <p className="text-body text-ink-secondary">
          Consulte los informes y cuide los datos del comedor.
        </p>
      </header>

      <RetencionCard />

      <div className="flex flex-col gap-2 rounded-lg border border-hairline bg-surface-subtle p-4">
        <div className="flex items-center gap-3">
          <ChartColumn aria-hidden="true" className="size-6 shrink-0 text-ink-muted" />
          <h2 className="flex-1 text-body font-semibold text-ink-secondary">Informes de gestión</h2>
          <span className="rounded-pill bg-surface-hover px-3 py-1 text-label font-medium text-ink-secondary">
            Próximamente
          </span>
        </div>
        <p className="text-label text-ink-secondary">
          Aquí podrá consultar los informes para la Junta y los donantes.
        </p>
      </div>
    </div>
  )
}
