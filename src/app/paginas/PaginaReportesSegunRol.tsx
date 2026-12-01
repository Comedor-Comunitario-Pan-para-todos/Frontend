import { ConPermiso } from '@/modules/auth/ui/ConPermiso.tsx'
import { PaginaReportes } from '@/modules/reportes/ui/panel/PaginaReportes.tsx'
import { PaginaProximamente } from './PaginaProximamente.tsx'
import { PaginaReportesCoordinadora } from './PaginaReportesCoordinadora.tsx'

export function PaginaReportesSegunRol() {
  return (
    <ConPermiso
      permiso="reportes.exportarPadron"
      alternativa={
        <ConPermiso
          permiso="retencion.gestionar"
          alternativa={<PaginaProximamente modulo="Reportes" />}
        >
          <PaginaReportesCoordinadora />
        </ConPermiso>
      }
    >
      <PaginaReportes />
    </ConPermiso>
  )
}
