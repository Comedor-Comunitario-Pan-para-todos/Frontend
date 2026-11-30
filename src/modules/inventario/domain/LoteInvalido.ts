import type { NuevoLote } from './NuevoLote.ts'

/** Se intentó registrar un lote sin insumo, sin cantidad o con fechas que no cuadran. */
export class LoteInvalido extends Error {
  readonly lote: NuevoLote

  constructor(lote: NuevoLote) {
    super(`Lote inválido: ${lote.insumo}`)
    this.name = 'LoteInvalido'
    this.lote = lote
  }
}
