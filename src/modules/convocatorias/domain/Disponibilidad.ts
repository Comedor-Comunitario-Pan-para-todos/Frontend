export const ESTADOS_DE_DISPONIBILIDAD = ['POSTULADO', 'SELECCIONADO', 'CANCELADO'] as const

/** Confirmó el turno, ya tiene tarea asignada o canceló su cupo. */
export type EstadoDisponibilidad = (typeof ESTADOS_DE_DISPONIBILIDAD)[number]

/** Voluntario que confirmó: solo lo que ve la Coordinadora en la lista. */
export interface VoluntarioDelTurno {
  readonly id: string
  readonly nombreCompleto: string
}

/** Respuesta de un voluntario a una convocatoria (RF-13, HU-15). Hay una por persona y turno. */
export interface Disponibilidad {
  readonly id: string
  readonly idConvocatoria: string
  readonly voluntario: VoluntarioDelTurno
  readonly estado: EstadoDisponibilidad
  /** Por qué canceló. Es null mientras el turno siga confirmado. */
  readonly motivoCancelacion: string | null
  /** Momento de la última respuesta, en ISO 8601. */
  readonly respondidaEn: string
}

export function estaConfirmada({ estado }: Pick<Disponibilidad, 'estado'>): boolean {
  return estado !== 'CANCELADO'
}
