import type {
  DatosDeExcepcion,
  ExcepcionEntrega,
} from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'

export const LUCIA: Autorizador = { id: 'usu-lucia', nombreCompleto: 'Lucía Rivera' }

export const DATOS_ROSA: DatosDeExcepcion = {
  idTurno: 'tur-rosa',
  tipo: 'RACION_EXTRA',
  cantidad: 1,
  justificacion: 'Cuida a su esposo, que no puede venir hasta la sede.',
  idAutorizador: LUCIA.id,
}

export const EXCEPCION_ROSA: ExcepcionEntrega = {
  id: 'exc-rosa',
  turno: { id: 'tur-rosa', numero: 12, nombreCompleto: 'Rosa Martínez' },
  tipo: 'RACION_EXTRA',
  cantidad: 1,
  justificacion: 'Cuida a su esposo, que no puede venir hasta la sede.',
  autorizadaPor: LUCIA,
  registradaEn: '2026-11-29T17:20:00.000Z',
}

export const EXCEPCION_CARLOS: ExcepcionEntrega = {
  id: 'exc-carlos',
  turno: { id: 'tur-carlos', numero: 7, nombreCompleto: 'Carlos Andrés Mejía' },
  tipo: 'MERCADO_LLEVAR',
  cantidad: 2,
  justificacion: 'Familia numerosa, con cinco niños en casa.',
  autorizadaPor: LUCIA,
  registradaEn: '2026-11-29T16:40:00.000Z',
}
