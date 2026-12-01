import type { IncidenteDeFrio } from '@/modules/cadenaFrio/domain/IncidenteDeFrio.ts'
import { IncidenteInvalido } from '@/modules/cadenaFrio/domain/IncidenteInvalido.ts'
import type { ReporteDeIncidente } from '@/modules/cadenaFrio/domain/ReporteDeIncidente.ts'
import {
  erroresDeIncidente,
  limpiarReporte,
} from '@/modules/cadenaFrio/domain/reglasDeIncidente.ts'
import type { CadenaFrioRepository } from './ports/CadenaFrioRepository.ts'

interface Dependencias {
  readonly repositorio: CadenaFrioRepository
}

export type ReportarIncidente = (reporte: ReporteDeIncidente) => Promise<IncidenteDeFrio>

export function crearReportarIncidente({ repositorio }: Dependencias): ReportarIncidente {
  return async (reporte) => {
    const limpio = limpiarReporte(reporte)
    const errores = erroresDeIncidente(limpio)
    if (Object.keys(errores).length > 0) throw new IncidenteInvalido(errores)
    return repositorio.registrar(limpio)
  }
}
