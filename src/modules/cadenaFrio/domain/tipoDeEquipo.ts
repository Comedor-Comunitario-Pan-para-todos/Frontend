export const TIPOS_DE_EQUIPO = ['NEVERA', 'CONGELADOR'] as const

export type TipoDeEquipo = (typeof TIPOS_DE_EQUIPO)[number]
