export const MOTIVOS_DE_DESCARTE = [
  'VENCIMIENTO_FECHA',
  'DESCOMPOSICION_FISICA',
  'FALLO_CADENA_FRIO',
  'CONTAMINACION_CRUZADA',
  'ROTURA_EMPAQUE',
] as const

export type MotivoDeDescarte = (typeof MOTIVOS_DE_DESCARTE)[number]

export function esMotivoDeDescarte(valor: string): valor is MotivoDeDescarte {
  return (MOTIVOS_DE_DESCARTE as readonly string[]).includes(valor)
}
