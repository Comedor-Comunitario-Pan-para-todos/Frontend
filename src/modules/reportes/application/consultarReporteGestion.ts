import { esPeriodo, periodoDe } from '@/modules/reportes/domain/periodoDeGestion.ts'
import { PeriodoInvalido } from '@/modules/reportes/domain/PeriodoInvalido.ts'
import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'
import type { ReporteGestionRepository } from './ports/ReporteGestionRepository.ts'

interface Dependencias {
  readonly repositorio: ReporteGestionRepository
  readonly hoy: () => string
}

export type ConsultarReporteGestion = (
  periodo: string,
  signal?: AbortSignal,
) => Promise<ReporteGestion>

export function crearConsultarReporteGestion({
  repositorio,
  hoy,
}: Dependencias): ConsultarReporteGestion {
  return async (periodo, signal) => {
    if (!esPeriodo(periodo) || periodo > periodoDe(hoy())) throw new PeriodoInvalido(periodo)
    return repositorio.consultar(periodo, signal)
  }
}
