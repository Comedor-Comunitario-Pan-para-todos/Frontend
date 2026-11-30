import type { UnidadDeMedida } from '@/modules/inventario/domain/unidadDeMedida.ts'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'
import type { MotivoDeDescarte } from './motivoDeDescarte.ts'

export interface LoteDescartado {
  readonly id: string
  readonly codigo: string
  readonly insumo: string
  readonly unidad: UnidadDeMedida
}

export interface Descarte {
  readonly id: string
  readonly lote: LoteDescartado
  readonly cantidad: number
  readonly motivo: MotivoDeDescarte
  readonly evaluadoPor: string | null
  readonly autorizadoPor: Autorizador
  readonly registradoPor: string
  readonly registradoEn: string
}
