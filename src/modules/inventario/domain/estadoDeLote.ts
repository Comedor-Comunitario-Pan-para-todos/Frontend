// `BLOQUEADO` lo pone el servidor al lote vencido, que nadie puede usar hasta que se revise (RF-09).
// Desde entonces el servidor ya no usa `VENCIDO`, pero se sigue leyendo por los lotes viejos.
export const ESTADOS_DE_LOTE = [
  'DISPONIBLE',
  'AGOTADO',
  'VENCIDO',
  'BLOQUEADO',
  'DESCARTADO',
] as const

export type EstadoDeLote = (typeof ESTADOS_DE_LOTE)[number]
