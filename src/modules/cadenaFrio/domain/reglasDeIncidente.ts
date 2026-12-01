import type { ReporteDeIncidente } from './ReporteDeIncidente.ts'

export const TEMPERATURA_MINIMA = -50
export const TEMPERATURA_MAXIMA = 60
export const MAXIMO_DE_INSUMOS = 100
export const LARGO_MAXIMO_INSUMO = 255
export const LARGO_MAXIMO_ACCION = 1000

const MAXIMO_DE_MINUTOS = 2_147_483_647

export interface ErroresDeIncidente {
  readonly equipo?: 'sin-elegir'
  readonly temperatura?: 'no-es-numero' | 'fuera-de-rango' | 'muchos-decimales'
  readonly minutos?: 'no-es-valido'
  readonly insumos?: 'demasiados' | 'muy-largo'
  readonly accionCorrectiva?: 'vacia' | 'muy-larga'
}

function sinEspaciosDeMas(texto: string): string {
  return texto.replace(/\s+/g, ' ').trim()
}

export function limpiarInsumos(insumos: readonly string[]): string[] {
  const vistos = new Set<string>()
  return insumos.map(sinEspaciosDeMas).filter((insumo) => {
    const clave = insumo.toLocaleLowerCase('es')
    if (insumo === '' || vistos.has(clave)) return false
    vistos.add(clave)
    return true
  })
}

export function limpiarReporte(reporte: ReporteDeIncidente): ReporteDeIncidente {
  return {
    ...reporte,
    insumosAfectados: limpiarInsumos(reporte.insumosAfectados),
    accionCorrectiva: reporte.accionCorrectiva.trim(),
  }
}

function errorDeTemperatura(temperatura: number): ErroresDeIncidente['temperatura'] {
  if (!Number.isFinite(temperatura)) return 'no-es-numero'
  if (temperatura < TEMPERATURA_MINIMA || temperatura > TEMPERATURA_MAXIMA) return 'fuera-de-rango'
  return Number(temperatura.toFixed(1)) === temperatura ? undefined : 'muchos-decimales'
}

function errorDeInsumos(insumos: readonly string[]): ErroresDeIncidente['insumos'] {
  if (insumos.length > MAXIMO_DE_INSUMOS) return 'demasiados'
  return insumos.some((insumo) => insumo.length > LARGO_MAXIMO_INSUMO) ? 'muy-largo' : undefined
}

function errorDeAccion(accion: string): ErroresDeIncidente['accionCorrectiva'] {
  if (accion === '') return 'vacia'
  return accion.length > LARGO_MAXIMO_ACCION ? 'muy-larga' : undefined
}

function minutosValidos(minutos: number): boolean {
  return Number.isInteger(minutos) && minutos >= 0 && minutos <= MAXIMO_DE_MINUTOS
}

/** Revisa un reporte ya limpio (ver `limpiarReporte`). */
export function erroresDeIncidente(reporte: ReporteDeIncidente): ErroresDeIncidente {
  const temperatura = errorDeTemperatura(reporte.temperatura)
  const insumos = errorDeInsumos(reporte.insumosAfectados)
  const accionCorrectiva = errorDeAccion(reporte.accionCorrectiva)

  return {
    ...(reporte.idEquipo === '' && { equipo: 'sin-elegir' }),
    ...(temperatura && { temperatura }),
    ...(!minutosValidos(reporte.minutos) && { minutos: 'no-es-valido' }),
    ...(insumos && { insumos }),
    ...(accionCorrectiva && { accionCorrectiva }),
  }
}
