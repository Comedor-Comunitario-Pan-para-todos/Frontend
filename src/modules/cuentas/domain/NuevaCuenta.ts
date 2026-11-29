import type { Rol } from '@/modules/auth/domain/Usuario.ts'

export interface NuevaCuenta {
  readonly nombreCompleto: string
  readonly email: string
  readonly rol: Rol
  readonly contrasenaTemporal: string
}
