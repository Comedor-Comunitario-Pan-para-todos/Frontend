import type { EstadoDeLote } from './estadoDeLote.ts'

export interface FiltroInventario {
  readonly busqueda: string
  readonly estado: EstadoDeLote | null
  readonly soloProximosAVencer: boolean
  readonly pagina: number
}

export const FILTRO_INICIAL: FiltroInventario = {
  busqueda: '',
  estado: null,
  soloProximosAVencer: false,
  pagina: 1,
}
