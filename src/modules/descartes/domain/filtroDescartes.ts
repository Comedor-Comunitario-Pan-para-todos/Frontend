import type { MotivoDeDescarte } from './motivoDeDescarte.ts'

export interface FiltroDescartes {
  readonly motivo: MotivoDeDescarte | null
  readonly desde: string | null
  readonly hasta: string | null
  readonly pagina: number
}

export const FILTRO_INICIAL: FiltroDescartes = {
  motivo: null,
  desde: null,
  hasta: null,
  pagina: 1,
}
