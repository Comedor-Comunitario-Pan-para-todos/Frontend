import { erroresDeFechas } from './fechasDeLote.ts'
import type { NuevoLote } from './NuevoLote.ts'

export function esNuevoLoteValido(lote: NuevoLote, hoy: string): boolean {
  const errores = erroresDeFechas(lote, hoy)
  return (
    lote.insumo !== '' &&
    lote.categoria !== '' &&
    Number.isFinite(lote.cantidad) &&
    lote.cantidad > 0 &&
    errores.fechaRecepcion === undefined &&
    errores.fechaVencimiento === undefined
  )
}
