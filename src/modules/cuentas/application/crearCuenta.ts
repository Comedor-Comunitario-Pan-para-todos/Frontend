import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import type { NuevaCuenta } from '@/modules/cuentas/domain/NuevaCuenta.ts'
import type { CuentasRepository } from './ports/CuentasRepository.ts'

interface Dependencias {
  readonly repositorio: CuentasRepository
}

export type CrearCuenta = (cuenta: NuevaCuenta) => Promise<Cuenta>

export function crearCrearCuenta({ repositorio }: Dependencias): CrearCuenta {
  return ({ nombreCompleto, email, rol, contrasenaTemporal }) =>
    repositorio.crear({
      nombreCompleto: nombreCompleto.replace(/\s+/g, ' ').trim(),
      email: email.trim().toLowerCase(),
      rol,
      contrasenaTemporal,
    })
}
