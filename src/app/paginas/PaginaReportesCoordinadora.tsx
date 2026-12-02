import { BalanceDonacionesCard } from '@/modules/reportes/ui/acceso/BalanceDonacionesCard.tsx'
import { InformeGestionCard } from '@/modules/reportes/ui/acceso/InformeGestionCard.tsx'
import { RetencionCard } from '@/modules/retencion/ui/acceso/RetencionCard.tsx'

export function PaginaReportesCoordinadora() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-4">
      <header className="flex flex-col gap-1">
        <h1 className="text-heading font-semibold text-ink">Reportes</h1>
        <p className="text-body text-ink-secondary">
          Consulte los informes y cuide los datos del comedor.
        </p>
      </header>

      <InformeGestionCard />
      <BalanceDonacionesCard />
      <RetencionCard />
    </div>
  )
}
