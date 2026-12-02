import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'
import { esPeriodo, periodoDe } from '@/modules/reportes/domain/periodoDeGestion.ts'
import { PeriodoInvalido } from '@/modules/reportes/domain/PeriodoInvalido.ts'
import type { BalanceDonacionesRepository } from './ports/BalanceDonacionesRepository.ts'

interface Dependencias {
  readonly repositorio: BalanceDonacionesRepository
  readonly hoy: () => string
}

export type ConsultarBalanceDonaciones = (
  periodo: string,
  signal?: AbortSignal,
) => Promise<BalanceDonaciones>

export function crearConsultarBalanceDonaciones({
  repositorio,
  hoy,
}: Dependencias): ConsultarBalanceDonaciones {
  return async (periodo, signal) => {
    if (!esPeriodo(periodo) || periodo > periodoDe(hoy())) throw new PeriodoInvalido(periodo)
    return repositorio.consultar(periodo, signal)
  }
}
