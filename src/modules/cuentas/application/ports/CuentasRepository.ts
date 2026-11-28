import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import type { FiltroCuentas } from '@/modules/cuentas/domain/filtroCuentas.ts'

export interface CriteriosCuentas extends FiltroCuentas {
  readonly porPagina: number
}

export interface PaginaDeCuentas {
  readonly cuentas: readonly Cuenta[]
  readonly total: number
  readonly pagina: number
  readonly totalPaginas: number
}

export interface CuentasRepository {
  consultar(criterios: CriteriosCuentas, signal?: AbortSignal): Promise<PaginaDeCuentas>
}
