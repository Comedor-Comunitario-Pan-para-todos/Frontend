import type { UnidadDeMedida } from './unidadDeMedida.ts'

export interface NuevoLote {
  readonly insumo: string
  readonly categoria: string
  readonly cantidad: number
  readonly unidad: UnidadDeMedida
  readonly fechaRecepcion: string
  readonly fechaVencimiento: string
  readonly codigo: string | null
  readonly donante: string | null
  readonly observaciones: string | null
}
