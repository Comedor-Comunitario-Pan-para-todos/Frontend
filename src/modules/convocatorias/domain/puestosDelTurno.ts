import type { Asignacion } from './Asignacion.ts'
import type { Convocatoria } from './Convocatoria.ts'
import { estaConfirmada, type Disponibilidad } from './Disponibilidad.ts'
import type { Puesto } from './Puesto.ts'

/** Turno del voluntario con el puesto que le tocó; `null` si todavía no tiene. */
export interface TurnoConPuesto {
  readonly convocatoria: Convocatoria
  readonly puesto: Puesto | null
}

/** El puesto de esa respuesta. Quien canceló no tiene puesto, aunque el servidor lo conserve. */
export function puestoDe(
  disponibilidad: Disponibilidad,
  asignaciones: readonly Asignacion[],
): Puesto | null {
  if (!estaConfirmada(disponibilidad)) return null
  const asignacion = asignaciones.find((a) => a.idDisponibilidad === disponibilidad.id)
  return asignacion?.puesto ?? null
}

/** Quiénes confirmaron y siguen sin puesto, en el mismo orden (SRS HU-16: se resaltan). */
export function sinPuesto(
  respuestas: readonly Disponibilidad[],
  asignaciones: readonly Asignacion[],
): Disponibilidad[] {
  return respuestas.filter(
    (respuesta) => estaConfirmada(respuesta) && puestoDe(respuesta, asignaciones) === null,
  )
}

/** Solo se asigna en turnos de hoy en adelante que no se cancelaron. `hoy` va en AAAA-MM-DD. */
export function admitePuestos(
  { fecha, estado }: Pick<Convocatoria, 'fecha' | 'estado'>,
  hoy: string,
): boolean {
  return fecha >= hoy && estado !== 'CANCELADA'
}

/** El puesto del voluntario en ese turno, buscado entre sus propias asignaciones. */
export function miPuestoEn(
  idConvocatoria: string,
  misAsignaciones: readonly Asignacion[],
): Puesto | null {
  return misAsignaciones.find((a) => a.idConvocatoria === idConvocatoria)?.puesto ?? null
}

/**
 * Los turnos confirmados de hoy, del más temprano al más tarde, con su puesto (HU-16: el
 * voluntario lo ve al abrir la aplicación ese día).
 */
export function turnosDeHoy(
  confirmados: readonly Convocatoria[],
  misAsignaciones: readonly Asignacion[],
  hoy: string,
): TurnoConPuesto[] {
  return confirmados
    .filter(({ fecha, estado }) => fecha === hoy && estado !== 'CANCELADA')
    .sort((a, b) => a.horaInicio.localeCompare(b.horaInicio))
    .map((convocatoria) => ({
      convocatoria,
      puesto: miPuestoEn(convocatoria.id, misAsignaciones),
    }))
}
