import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import type { CuentasRepository } from './ports/CuentasRepository.ts'

interface Dependencias {
  readonly repositorio: CuentasRepository
}

export type CambiarEstadoCuenta = (id: string, activa: boolean) => Promise<Cuenta>

export function crearCambiarEstadoCuenta({ repositorio }: Dependencias): CambiarEstadoCuenta {
  return (id, activa) => (activa ? repositorio.activar(id) : repositorio.desactivar(id))
}
