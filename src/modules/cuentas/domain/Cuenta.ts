import type { Rol } from '@/modules/auth/domain/Usuario.ts'

export interface Cuenta {
  readonly id: string
  readonly email: string
  readonly nombreCompleto: string
  readonly rol: Rol
  readonly activa: boolean
  readonly actualizadaEn: string
}
