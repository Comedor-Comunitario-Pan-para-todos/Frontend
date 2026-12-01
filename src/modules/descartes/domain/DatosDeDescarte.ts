import type { MotivoDeDescarte } from './motivoDeDescarte.ts'

export interface DatosDeDescarte {
  readonly idLote: string
  readonly cantidad: number
  readonly motivo: MotivoDeDescarte
  readonly evaluadoPor: string | null
  readonly idAutorizador: string
}
