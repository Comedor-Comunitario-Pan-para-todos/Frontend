import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { proximas } from '@/modules/convocatorias/domain/convocatoriasPorDia.ts'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
  readonly hoy: () => string
}

export interface ConvocatoriasDelVoluntario {
  readonly convocatorias: readonly Convocatoria[]
  readonly misRespuestas: readonly Disponibilidad[]
}

export type ConsultarConvocatoriasDelVoluntario = () => Promise<ConvocatoriasDelVoluntario>

/** Trae las convocatorias de hoy en adelante y lo que el voluntario ha respondido. */
export function crearConsultarConvocatoriasDelVoluntario({
  repositorio,
  hoy,
}: Dependencias): ConsultarConvocatoriasDelVoluntario {
  return async () => {
    const desde = hoy()
    const [publicadas, misRespuestas] = await Promise.all([
      repositorio.consultarDesde(desde),
      repositorio.consultarMisRespuestas(),
    ])
    return { convocatorias: proximas(publicadas, desde), misRespuestas }
  }
}
