import type { UnidadDeMedida } from '@/modules/inventario/domain/unidadDeMedida.ts'

const NOMBRE_DE_UNIDAD: Record<UnidadDeMedida, string> = {
  KG: 'Kilos',
  G: 'Gramos',
  L: 'Litros',
  ML: 'Mililitros',
  UNIDAD: 'Unidades',
}

const NUMERO = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 3 })

export function nombreDeUnidadEnTabla(unidad: UnidadDeMedida): string {
  return NOMBRE_DE_UNIDAD[unidad]
}

export function formatearNumero(valor: number): string {
  return NUMERO.format(valor)
}
