export const TIPOS_DE_EXCEPCION = ['RACION_EXTRA', 'MERCADO_LLEVAR'] as const

/** Lo que se entrega de más: una ración o un mercado para llevar (RF-07, HU-19). */
export type TipoExcepcion = (typeof TIPOS_DE_EXCEPCION)[number]

/** Coordinadora que puede autorizar una excepción: solo lo que se muestra al elegirla. */
export interface Autorizador {
  readonly id: string
  readonly nombreCompleto: string
}

/** Turno de la fila al que pertenece la excepción: solo lo que se muestra en la lista. */
export interface TurnoDeLaExcepcion {
  readonly id: string
  readonly numero: number
  readonly nombreCompleto: string
}

/** Lo que se diligencia para registrar una excepción. */
export interface DatosDeExcepcion {
  readonly idTurno: string
  readonly tipo: TipoExcepcion
  readonly cantidad: number
  readonly justificacion: string
  readonly idAutorizador: string
}

/** Entrega por fuera de lo normal, ya registrada (RF-07). Cada turno tiene una como máximo. */
export interface ExcepcionEntrega {
  readonly id: string
  readonly turno: TurnoDeLaExcepcion
  readonly tipo: TipoExcepcion
  readonly cantidad: number
  readonly justificacion: string
  readonly autorizadaPor: Autorizador
  /** Momento del registro, en ISO 8601. */
  readonly registradaEn: string
}

/** Lo que pone el servidor al guardarla; lo demás es lo que se diligenció. */
export type RegistroDeExcepcion = Pick<ExcepcionEntrega, 'id' | 'registradaEn'>

export function esTipoExcepcion(valor: string): valor is TipoExcepcion {
  return (TIPOS_DE_EXCEPCION as readonly string[]).includes(valor)
}
