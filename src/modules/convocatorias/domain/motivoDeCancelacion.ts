/** El servidor lo guarda en 255 caracteres con un texto propio adelante; con 200 siempre cabe. */
export const LARGO_MAXIMO_MOTIVO = 200

export type ErrorDeMotivo = 'vacio' | 'muy-largo'

/** El motivo se guarda sin los espacios de los extremos. */
export function limpiarMotivo(texto: string): string {
  return texto.trim()
}

export function errorDeMotivo(texto: string): ErrorDeMotivo | undefined {
  const limpio = limpiarMotivo(texto)
  if (limpio === '') return 'vacio'
  return limpio.length > LARGO_MAXIMO_MOTIVO ? 'muy-largo' : undefined
}
