import type { Convocatoria } from './Convocatoria.ts'
import { estaConfirmada, type Disponibilidad } from './Disponibilidad.ts'

type Cupos = Pick<Convocatoria, 'cupos' | 'cuposConfirmados'>

/** Cómo ve el voluntario una convocatoria. */
export type SituacionDelVoluntario = 'CONFIRMADA' | 'CON_CUPO' | 'SIN_CUPO'

export function cuposLibres({ cupos, cuposConfirmados }: Cupos): number {
  return Math.max(0, cupos - cuposConfirmados)
}

export function estaLlena(convocatoria: Cupos): boolean {
  return cuposLibres(convocatoria) === 0
}

export function admiteVoluntarios(convocatoria: Pick<Convocatoria, 'estado'> & Cupos): boolean {
  return convocatoria.estado === 'ABIERTA' && !estaLlena(convocatoria)
}

export function situacionDelVoluntario(
  convocatoria: Convocatoria,
  mia: Disponibilidad | null,
): SituacionDelVoluntario {
  if (mia && estaConfirmada(mia)) return 'CONFIRMADA'
  return admiteVoluntarios(convocatoria) ? 'CON_CUPO' : 'SIN_CUPO'
}
