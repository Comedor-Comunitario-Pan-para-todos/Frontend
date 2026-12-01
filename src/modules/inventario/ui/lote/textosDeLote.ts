import type { UnidadDeMedida } from '@/modules/inventario/domain/unidadDeMedida.ts'

const UNIDAD_EN_SINGULAR: Record<UnidadDeMedida, string> = {
  KG: 'kg',
  G: 'g',
  L: 'L',
  ML: 'mL',
  UNIDAD: 'unidad',
}

const UNIDAD_EN_PLURAL: Record<UnidadDeMedida, string> = {
  ...UNIDAD_EN_SINGULAR,
  UNIDAD: 'unidades',
}

export function nombreDeUnidad(unidad: UnidadDeMedida): string {
  return UNIDAD_EN_PLURAL[unidad]
}

const NUMERO = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 3 })

export function formatearCantidad(cantidad: number, unidad: UnidadDeMedida): string {
  const nombres = cantidad === 1 ? UNIDAD_EN_SINGULAR : UNIDAD_EN_PLURAL
  return `${NUMERO.format(cantidad)} ${nombres[unidad]}`
}

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic']

export function formatearFecha(fecha: string): string {
  const [anio, mes, dia] = fecha.split('-').map(Number) as [number, number, number]
  return `${dia} ${MESES[mes - 1]} ${anio}`
}
