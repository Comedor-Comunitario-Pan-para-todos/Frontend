import type { NuevoLote } from './NuevoLote.ts'

function quitarEspaciosSobrantes(texto: string): string {
  return texto.replace(/\s+/g, ' ').trim()
}

function textoONulo(texto: string | null): string | null {
  const limpio = quitarEspaciosSobrantes(texto ?? '')
  return limpio === '' ? null : limpio
}

export function limpiarNuevoLote(lote: NuevoLote): NuevoLote {
  return {
    ...lote,
    insumo: quitarEspaciosSobrantes(lote.insumo),
    categoria: quitarEspaciosSobrantes(lote.categoria),
    codigo: textoONulo(lote.codigo),
    donante: textoONulo(lote.donante),
    observaciones: textoONulo(lote.observaciones),
  }
}
