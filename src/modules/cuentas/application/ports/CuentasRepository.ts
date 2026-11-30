import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import type { DatosDeCuenta } from '@/modules/cuentas/domain/DatosDeCuenta.ts'
import type { FiltroCuentas } from '@/modules/cuentas/domain/filtroCuentas.ts'
import type { NuevaCuenta } from '@/modules/cuentas/domain/NuevaCuenta.ts'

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
  crear(cuenta: NuevaCuenta): Promise<Cuenta>
  editar(id: string, cambios: Partial<DatosDeCuenta>): Promise<Cuenta>
  desactivar(id: string): Promise<Cuenta>
  activar(id: string): Promise<Cuenta>
}
