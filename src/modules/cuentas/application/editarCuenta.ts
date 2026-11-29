import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import type { DatosDeCuenta } from '@/modules/cuentas/domain/DatosDeCuenta.ts'
import { limpiarDatosDeCuenta } from '@/modules/cuentas/domain/limpiarDatosDeCuenta.ts'
import type { CuentasRepository } from './ports/CuentasRepository.ts'

interface Dependencias {
  readonly repositorio: CuentasRepository
}

export type EditarCuenta = (cuenta: Cuenta, datos: DatosDeCuenta) => Promise<Cuenta>

const CAMPOS = ['nombreCompleto', 'email', 'rol'] as const

export function crearEditarCuenta({ repositorio }: Dependencias): EditarCuenta {
  return async (cuenta, datos) => {
    const limpios = limpiarDatosDeCuenta(datos)
    const cambios = Object.fromEntries(
      CAMPOS.filter((campo) => limpios[campo] !== cuenta[campo]).map((campo) => [
        campo,
        limpios[campo],
      ]),
    ) as Partial<DatosDeCuenta>
    if (Object.keys(cambios).length === 0) return cuenta
    return repositorio.editar(cuenta.id, cambios)
  }
}
