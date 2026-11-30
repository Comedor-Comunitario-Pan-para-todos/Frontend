export const ESTADOS_DE_LOTE = ['DISPONIBLE', 'AGOTADO', 'VENCIDO', 'DESCARTADO'] as const

export type EstadoDeLote = (typeof ESTADOS_DE_LOTE)[number]
