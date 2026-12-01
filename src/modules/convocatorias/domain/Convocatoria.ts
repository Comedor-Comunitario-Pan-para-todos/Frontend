export const FRANJAS = ['MANANA_PREPARACION', 'MEDIODIA_SERVICIO', 'TARDE_CIERRE_LAVADO'] as const

/** Parte de la jornada que cubre el turno. Se publica una sola vez por fecha. */
export type Franja = (typeof FRANJAS)[number]

export const ESTADOS_DE_CONVOCATORIA = ['ABIERTA', 'COMPLETA', 'CERRADA', 'CANCELADA'] as const

export type EstadoConvocatoria = (typeof ESTADOS_DE_CONVOCATORIA)[number]

/** Lo que define la Coordinadora al publicar (RF-13, HU-14). */
export interface DatosDeConvocatoria {
  /** Día del turno, en AAAA-MM-DD. */
  readonly fecha: string
  readonly franja: Franja
  /** Hora de Colombia en 24 horas, HH:mm. */
  readonly horaInicio: string
  readonly horaFin: string
  readonly cupos: number
}

/** Turno publicado en el que los voluntarios pueden confirmar su disponibilidad. */
export interface Convocatoria extends DatosDeConvocatoria {
  readonly id: string
  readonly cuposConfirmados: number
  readonly estado: EstadoConvocatoria
}

export function esFranja(valor: string): valor is Franja {
  return (FRANJAS as readonly string[]).includes(valor)
}
