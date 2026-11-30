import type { ExcepcionEntrega } from './ExcepcionEntrega.ts'

/** La última que se registró va primero. */
export function recientesPrimero(excepciones: readonly ExcepcionEntrega[]): ExcepcionEntrega[] {
  return [...excepciones].sort((a, b) => Date.parse(b.registradaEn) - Date.parse(a.registradaEn))
}

/** La excepción que ya tiene el turno, si la tiene. */
export function excepcionDelTurno(
  excepciones: readonly ExcepcionEntrega[],
  idTurno: string,
): ExcepcionEntrega | null {
  return excepciones.find((excepcion) => excepcion.turno.id === idTurno) ?? null
}
