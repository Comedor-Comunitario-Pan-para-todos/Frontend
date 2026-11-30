import { plazoDesdeDias, type UnidadDePlazo } from '@/modules/retencion/domain/plazo.ts'

const UNIDADES: Record<UnidadDePlazo, readonly [singular: string, plural: string]> = {
  DIAS: ['día', 'días'],
  MESES: ['mes', 'meses'],
  ANIOS: ['año', 'años'],
}

export const DATOS_BASICOS = {
  titulo: 'Datos básicos',
  detalle: 'Nombre, fecha de nacimiento y barrio',
} as const

export const DATOS_SENSIBLES = {
  titulo: 'Datos sensibles',
  detalle: 'Documento, teléfono y Sisbén',
} as const

/** Como se dice: «2 años», «18 meses», «45 días». */
export function textoDePlazo(dias: number): string {
  const { cantidad, unidad } = plazoDesdeDias(dias)
  const [singular, plural] = UNIDADES[unidad]
  return `${cantidad} ${cantidad === 1 ? singular : plural}`
}

/** Mientras el servidor no mande el nombre se dice el cargo: solo ella puede cambiar los plazos. */
export function nombreDeOperador(operador: string | null): string {
  return operador ?? 'Coordinadora'
}
