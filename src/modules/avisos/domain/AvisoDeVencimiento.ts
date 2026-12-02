export const TIPOS_DE_AVISO = ['PROXIMO_A_VENCER', 'LOTE_BLOQUEADO'] as const

export type TipoDeAviso = (typeof TIPOS_DE_AVISO)[number]

/**
 * Un aviso sin leer sobre un lote: que vence pronto o que ya venció y el sistema lo bloqueó.
 * La fecha es de calendario, `AAAA-MM-DD`.
 */
export interface AvisoDeVencimiento {
  readonly id: string
  readonly idLote: string
  readonly codigoLote: string
  readonly insumo: string
  readonly tipo: TipoDeAviso
  readonly fechaVencimiento: string
}
