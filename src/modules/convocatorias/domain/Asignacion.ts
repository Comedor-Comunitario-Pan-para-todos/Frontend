import type { Puesto } from './Puesto.ts'

/**
 * Puesto que la Coordinadora le dio a un voluntario en un turno (RF-14, HU-16). Hay a lo sumo
 * una por respuesta y no se cambia después.
 */
export interface Asignacion {
  readonly id: string
  readonly idDisponibilidad: string
  readonly idConvocatoria: string
  readonly puesto: Puesto
}
