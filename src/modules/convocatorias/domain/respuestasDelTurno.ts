import type { Convocatoria } from './Convocatoria.ts'
import { estaConfirmada, type Disponibilidad } from './Disponibilidad.ts'

function recientesPrimero(a: Disponibilidad, b: Disponibilidad): number {
  return Date.parse(b.respondidaEn) - Date.parse(a.respondidaEn)
}

/** Quiénes van, en el orden en que confirmaron. */
export function confirmadas(respuestas: readonly Disponibilidad[]): Disponibilidad[] {
  return respuestas.filter(estaConfirmada).sort((a, b) => recientesPrimero(b, a))
}

/** Quiénes cancelaron: la última cancelación va primero. */
export function canceladas(respuestas: readonly Disponibilidad[]): Disponibilidad[] {
  return respuestas.filter((respuesta) => !estaConfirmada(respuesta)).sort(recientesPrimero)
}

/** Lo que respondió el voluntario a esa convocatoria, si ya respondió. */
export function respuestaA(
  misRespuestas: readonly Disponibilidad[],
  idConvocatoria: string,
): Disponibilidad | null {
  return misRespuestas.find((respuesta) => respuesta.idConvocatoria === idConvocatoria) ?? null
}

/** De las convocatorias, las que el voluntario tiene confirmadas. */
export function turnosConfirmados(
  convocatorias: readonly Convocatoria[],
  misRespuestas: readonly Disponibilidad[],
): Convocatoria[] {
  const ids = new Set(misRespuestas.filter(estaConfirmada).map((r) => r.idConvocatoria))
  return convocatorias.filter(({ id }) => ids.has(id))
}
