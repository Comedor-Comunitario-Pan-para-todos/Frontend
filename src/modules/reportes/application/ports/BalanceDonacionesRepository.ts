import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'

export interface BalanceDonacionesRepository {
  consultar(periodo: string, signal?: AbortSignal): Promise<BalanceDonaciones>
}
