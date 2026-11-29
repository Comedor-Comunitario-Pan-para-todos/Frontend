export const UNIDADES_DE_PLAZO = ['DIAS', 'MESES', 'ANIOS'] as const

export type UnidadDePlazo = (typeof UNIDADES_DE_PLAZO)[number]

/** Un plazo como lo escribe la Coordinadora: «2 años», «18 meses». El servidor lo guarda en días. */
export interface Plazo {
  readonly cantidad: number
  readonly unidad: UnidadDePlazo
}

export type ErrorDePlazo = 'vacio' | 'no-es-entero-positivo' | 'excede-el-maximo'

/** Meses de 30 días y años de 365: la retención no necesita el día exacto del calendario. */
const DIAS_POR_UNIDAD: Record<UnidadDePlazo, number> = { DIAS: 1, MESES: 30, ANIOS: 365 }

/** 100 años, el máximo que acepta el servidor. */
export const MAXIMO_DE_DIAS = 36_500

const SOLO_CIFRAS = /^\d+$/

export function esUnidadDePlazo(valor: string): valor is UnidadDePlazo {
  return (UNIDADES_DE_PLAZO as readonly string[]).includes(valor)
}

export function esPlazoEnDiasValido(dias: number): boolean {
  return Number.isInteger(dias) && dias >= 1 && dias <= MAXIMO_DE_DIAS
}

export function plazoEnDias({ cantidad, unidad }: Plazo): number {
  return cantidad * DIAS_POR_UNIDAD[unidad]
}

/** La unidad más grande que da un número exacto; lo que no da meses ni años se queda en días. */
export function plazoDesdeDias(dias: number): Plazo {
  if (dias % DIAS_POR_UNIDAD.ANIOS === 0) {
    return { cantidad: dias / DIAS_POR_UNIDAD.ANIOS, unidad: 'ANIOS' }
  }
  if (dias % DIAS_POR_UNIDAD.MESES === 0) {
    return { cantidad: dias / DIAS_POR_UNIDAD.MESES, unidad: 'MESES' }
  }
  return { cantidad: dias, unidad: 'DIAS' }
}

/** Qué está mal en lo que se escribió (HU-23): no se aceptan plazos vacíos, negativos ni con letras. */
export function errorDePlazo(texto: string, unidad: UnidadDePlazo): ErrorDePlazo | null {
  const limpio = texto.trim()
  if (limpio === '') return 'vacio'
  if (!SOLO_CIFRAS.test(limpio) || Number(limpio) === 0) return 'no-es-entero-positivo'
  if (plazoEnDias({ cantidad: Number(limpio), unidad }) > MAXIMO_DE_DIAS) return 'excede-el-maximo'
  return null
}
