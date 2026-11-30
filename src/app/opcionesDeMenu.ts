import { UserCog, type LucideIcon } from 'lucide-react'
import type { Permiso } from '@/modules/auth/domain/permisos.ts'

export interface OpcionDeMenu {
  readonly ruta: string
  readonly nombre: string
  readonly descripcion: string
  readonly permiso: Permiso
  readonly Icono: LucideIcon
}

export const OPCIONES_DE_MENU: readonly OpcionDeMenu[] = [
  {
    ruta: '/cuentas',
    nombre: 'Gestión de usuarios',
    descripcion: 'Cuentas, roles y accesos',
    permiso: 'cuentas.gestionar',
    Icono: UserCog,
  },
]
