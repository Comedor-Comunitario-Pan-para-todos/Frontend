import { ConPermiso } from '@/modules/auth/ui/ConPermiso.tsx'
import { PaginaBalance } from '@/modules/reportes/ui/balance/PaginaBalance.tsx'
import { PaginaReportes } from '@/modules/reportes/ui/panel/PaginaReportes.tsx'
import { PaginaProximamente } from './PaginaProximamente.tsx'
import { PaginaReportesCoordinadora } from './PaginaReportesCoordinadora.tsx'

// Al Donante solo le corresponde el balance de sus donaciones, así que lo ve aquí mismo.
export function PaginaReportesSegunRol() {
  return (
    <ConPermiso
      permiso="reportes.exportarPadron"
      alternativa={
        <ConPermiso
          permiso="retencion.gestionar"
          alternativa={
            <ConPermiso
              permiso="reportes.verBalance"
              alternativa={<PaginaProximamente modulo="Reportes" />}
            >
              <PaginaBalance />
            </ConPermiso>
          }
        >
          <PaginaReportesCoordinadora />
        </ConPermiso>
      }
    >
      <PaginaReportes />
    </ConPermiso>
  )
}
