import type { Rol } from '@/modules/auth/domain/Usuario.ts'

export type EstadoBuscado = 'todas' | 'activas' | 'inactivas'

export interface FiltroCuentas {
  readonly busqueda: string
  readonly rol: Rol | null
  readonly estado: EstadoBuscado
  readonly pagina: number
}

export const FILTRO_INICIAL: FiltroCuentas = {
  busqueda: '',
  rol: null,
  estado: 'todas',
  pagina: 1,
}
