export const UNIDADES_DE_MEDIDA = ['KG', 'G', 'L', 'ML', 'UNIDAD'] as const

export type UnidadDeMedida = (typeof UNIDADES_DE_MEDIDA)[number]
