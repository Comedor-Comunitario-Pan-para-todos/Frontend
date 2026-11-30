import type { TipoExcepcion } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'

export const NOMBRE_DE_TIPO: Record<TipoExcepcion, string> = {
  RACION_EXTRA: 'Ración extra',
  MERCADO_LLEVAR: 'Mercado para llevar',
}

const UNIDADES: Record<TipoExcepcion, readonly [singular: string, plural: string]> = {
  RACION_EXTRA: ['ración', 'raciones'],
  MERCADO_LLEVAR: ['mercado', 'mercados'],
}

interface Entrega {
  readonly tipo: TipoExcepcion
  readonly cantidad: number
}

/** Como se dice: «1 ración», «3 mercados». */
export function textoDeCantidad({ tipo, cantidad }: Entrega): string {
  const [singular, plural] = UNIDADES[tipo]
  return `${cantidad} ${cantidad === 1 ? singular : plural}`
}

/** Lo que se entregó de más: «Ración extra · 2 raciones». */
export function textoDeEntrega(entrega: Entrega): string {
  return `${NOMBRE_DE_TIPO[entrega.tipo]} · ${textoDeCantidad(entrega)}`
}
