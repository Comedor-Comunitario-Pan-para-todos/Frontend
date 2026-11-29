import { ConPermiso } from '@/modules/auth/ui/ConPermiso.tsx'
import { PaginaReportes } from '@/modules/reportes/ui/panel/PaginaReportes.tsx'
import { PaginaProximamente } from './PaginaProximamente.tsx'
import { PaginaReportesCoordinadora } from './PaginaReportesCoordinadora.tsx'

/**
 * Cada rol ve en Reportes lo suyo: el Presidente de la JAC exporta el padrón para la Alcaldía
 * (RF-18, HU-22) y la Coordinadora entra a la retención de datos (RF-22, HU-23). Los donantes
 * siguen viendo «Próximamente» hasta que se construya el suyo (RF-17).
 */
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
