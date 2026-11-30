export const CATEGORIAS_DE_INSUMO = [
  'Granos y cereales',
  'Enlatados',
  'Lácteos',
  'Cárnicos',
  'Frutas y verduras',
  'Aseo',
  'Otros',
] as const

export type CategoriaDeInsumo = (typeof CATEGORIAS_DE_INSUMO)[number]

export function esCategoriaDeInsumo(texto: string): texto is CategoriaDeInsumo {
  return CATEGORIAS_DE_INSUMO.some((categoria) => categoria === texto)
}
