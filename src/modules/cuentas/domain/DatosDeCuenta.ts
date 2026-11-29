import type { Rol } from '@/modules/auth/domain/Usuario.ts'

export interface DatosDeCuenta {
  readonly nombreCompleto: string
  readonly email: string
  readonly rol: Rol
}
