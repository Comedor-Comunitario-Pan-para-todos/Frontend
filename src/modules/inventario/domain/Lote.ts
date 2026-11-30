import type { EstadoDeLote } from './estadoDeLote.ts'
import type { UnidadDeMedida } from './unidadDeMedida.ts'

/** Una entrada de un insumo a bodega. Las fechas son de calendario, `AAAA-MM-DD`. */
export interface Lote {
  readonly id: string
  readonly codigo: string
  readonly insumo: string
  readonly categoria: string
  readonly cantidadInicial: number
  readonly cantidadActual: number
  readonly unidad: UnidadDeMedida
  readonly fechaRecepcion: string
  readonly fechaVencimiento: string
  readonly estado: EstadoDeLote
  readonly donante: string | null
  readonly observaciones: string | null
}
