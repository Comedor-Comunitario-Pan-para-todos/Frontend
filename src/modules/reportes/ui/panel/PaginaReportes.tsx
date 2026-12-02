import { BalanceDonacionesCard } from '@/modules/reportes/ui/acceso/BalanceDonacionesCard.tsx'
import { InformeGestionCard } from '@/modules/reportes/ui/acceso/InformeGestionCard.tsx'
import { ExportarPadron } from '@/modules/reportes/ui/exportarPadron/ExportarPadron.tsx'

/** Reportes del Presidente de la JAC: el informe de gestión (RF-16), el balance de donaciones (RF-17) y el padrón para la Alcaldía (HU-22). */
export function PaginaReportes() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-heading font-semibold text-ink">Reportes</h1>
        <p className="text-body text-ink-secondary">
          Consulte el informe de gestión y genere los archivos que pide la Alcaldía para el convenio
          de raciones.
        </p>
      </header>

      <InformeGestionCard />
      <BalanceDonacionesCard />
      <ExportarPadron />
    </div>
  )
}
