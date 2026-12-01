import type { TipoDeEquipo } from './tipoDeEquipo.ts'

export interface EquipoDeFrio {
  readonly id: string
  readonly nombre: string
  readonly tipo: TipoDeEquipo
  readonly activo: boolean
}
