import { tienePermiso } from '@/modules/auth/domain/permisos.ts'
import { useAuth } from '@/modules/auth/index.ts'
import { OPCIONES_DE_MENU, type OpcionDeMenu } from '../opcionesDeMenu.ts'

export function useOpcionesDeMenu(): readonly OpcionDeMenu[] {
  const { usuario } = useAuth()

  return OPCIONES_DE_MENU.filter(({ permiso }) => tienePermiso(usuario, permiso))
}
