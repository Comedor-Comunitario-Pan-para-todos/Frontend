import { esTipoExcepcion, type DatosDeExcepcion, type TipoExcepcion } from './ExcepcionEntrega.ts'

/** Lo máximo que guarda el servidor. */
export const LARGO_MAXIMO_JUSTIFICACION = 255

export const CANTIDAD_MINIMA = 1

/** Lo que falta o está mal en cada campo. Sin errores, queda vacío. */
export interface ErroresDeExcepcion {
  readonly tipo?: 'sin-elegir'
  readonly cantidad?: 'no-es-entero-positivo'
  readonly justificacion?: 'vacia' | 'muy-larga'
  readonly autorizador?: 'sin-elegir'
}

/** Lo que se diligencia en el formulario: el tipo y quien autoriza empiezan sin elegir. */
export interface BorradorDeExcepcion extends Omit<DatosDeExcepcion, 'idTurno' | 'tipo'> {
  readonly tipo: string
}

export function esCantidadValida(cantidad: number): boolean {
  return Number.isInteger(cantidad) && cantidad >= CANTIDAD_MINIMA
}

/** La justificación se guarda sin los espacios de los extremos. */
export function limpiarJustificacion(texto: string): string {
  return texto.trim()
}

function errorDeJustificacion(texto: string): ErroresDeExcepcion['justificacion'] {
  const limpia = limpiarJustificacion(texto)
  if (limpia === '') return 'vacia'
  return limpia.length > LARGO_MAXIMO_JUSTIFICACION ? 'muy-larga' : undefined
}

/**
 * Qué falta para guardar la excepción. HU-19: no se guarda sin justificación ni sin la
 * Coordinadora que la autorizó.
 */
export function erroresDeExcepcion(borrador: BorradorDeExcepcion): ErroresDeExcepcion {
  const justificacion = errorDeJustificacion(borrador.justificacion)

  return {
    ...(!esTipoExcepcion(borrador.tipo) && { tipo: 'sin-elegir' }),
    ...(!esCantidadValida(borrador.cantidad) && { cantidad: 'no-es-entero-positivo' }),
    ...(justificacion && { justificacion }),
    ...(borrador.idAutorizador === '' && { autorizador: 'sin-elegir' }),
  }
}

export function estaCompleta<T extends BorradorDeExcepcion>(
  borrador: T,
): borrador is T & { readonly tipo: TipoExcepcion } {
  return Object.keys(erroresDeExcepcion(borrador)).length === 0
}
