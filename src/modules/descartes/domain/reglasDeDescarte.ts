import type { DatosDeDescarte } from './DatosDeDescarte.ts'
import { esMotivoDeDescarte, type MotivoDeDescarte } from './motivoDeDescarte.ts'

export const LARGO_MAXIMO_EVALUADO_POR = 100

const DECIMALES_DE_CANTIDAD = 2

export interface ErroresDeDescarte {
  readonly cantidad?: 'no-es-positiva' | 'muchos-decimales' | 'supera-existencia'
  readonly motivo?: 'sin-elegir'
  readonly evaluadoPor?: 'muy-largo'
  readonly autorizador?: 'sin-elegir'
}

export interface BorradorDeDescarte extends Omit<DatosDeDescarte, 'motivo'> {
  readonly motivo: string
}

export function limpiarEvaluadoPor(texto: string | null): string | null {
  const limpio = (texto ?? '').replace(/\s+/g, ' ').trim()
  return limpio === '' ? null : limpio
}

function errorDeCantidad(cantidad: number, existencia: number): ErroresDeDescarte['cantidad'] {
  if (!Number.isFinite(cantidad) || cantidad <= 0) return 'no-es-positiva'
  if (Number(cantidad.toFixed(DECIMALES_DE_CANTIDAD)) !== cantidad) return 'muchos-decimales'
  return cantidad > existencia ? 'supera-existencia' : undefined
}

export function erroresDeDescarte(
  borrador: BorradorDeDescarte,
  existencia: number,
): ErroresDeDescarte {
  const cantidad = errorDeCantidad(borrador.cantidad, existencia)
  const evaluadoPor = limpiarEvaluadoPor(borrador.evaluadoPor)

  return {
    ...(cantidad && { cantidad }),
    ...(!esMotivoDeDescarte(borrador.motivo) && { motivo: 'sin-elegir' }),
    ...(evaluadoPor !== null &&
      evaluadoPor.length > LARGO_MAXIMO_EVALUADO_POR && { evaluadoPor: 'muy-largo' }),
    ...(borrador.idAutorizador === '' && { autorizador: 'sin-elegir' }),
  }
}

export function estaCompleto<T extends BorradorDeDescarte>(
  borrador: T,
  existencia: number,
): borrador is T & { readonly motivo: MotivoDeDescarte } {
  return Object.keys(erroresDeDescarte(borrador, existencia)).length === 0
}
