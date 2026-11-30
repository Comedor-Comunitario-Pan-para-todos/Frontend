import type { DatosDeDescarte } from '@/modules/descartes/domain/DatosDeDescarte.ts'
import type { Descarte } from '@/modules/descartes/domain/Descarte.ts'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'

export const LUCIA: Autorizador = { id: 'usu-lucia', nombreCompleto: 'Lucía Rivera' }

export const EXISTENCIA_POLLO = 12.5

export const DATOS_POLLO: DatosDeDescarte = {
  idLote: 'lot-pollo',
  cantidad: 4.25,
  motivo: 'FALLO_CADENA_FRIO',
  evaluadoPor: 'Don Jairo, cocinero',
  idAutorizador: LUCIA.id,
}

export const DESCARTE_POLLO: Descarte = {
  id: 'des-pollo',
  lote: { id: 'lot-pollo', codigo: 'LOT-0042', insumo: 'Pechuga de pollo', unidad: 'KG' },
  cantidad: 4.25,
  motivo: 'FALLO_CADENA_FRIO',
  evaluadoPor: 'Don Jairo, cocinero',
  autorizadoPor: LUCIA,
  registradoPor: 'Lucía Rivera',
  registradoEn: '2026-11-30T15:10:00.000Z',
}
