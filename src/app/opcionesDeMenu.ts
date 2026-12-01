import { CalendarCheck, UserCog, type LucideIcon } from 'lucide-react'
import type { Permiso } from '@/modules/auth/domain/permisos.ts'

export interface OpcionDeMenu {
  readonly ruta: string
  readonly nombre: string
  readonly descripcion: string
  readonly permiso: Permiso
  readonly Icono: LucideIcon
}

/** Cada rol ve una sola opción por ruta: «Convocatorias» se describe según lo que puede hacer. */
export const OPCIONES_DE_MENU: readonly OpcionDeMenu[] = [
  {
    ruta: '/convocatorias',
    nombre: 'Convocatorias',
    descripcion: 'Publicar turnos y ver quién confirmó',
    permiso: 'convocatorias.publicar',
    Icono: CalendarCheck,
  },
  {
    ruta: '/convocatorias',
    nombre: 'Convocatorias',
    descripcion: 'Confirmar turnos y ver los suyos',
    permiso: 'convocatorias.responder',
    Icono: CalendarCheck,
  },
  {
    ruta: '/cuentas',
    nombre: 'Gestión de usuarios',
    descripcion: 'Cuentas, roles y accesos',
    permiso: 'cuentas.gestionar',
    Icono: UserCog,
  },
]
