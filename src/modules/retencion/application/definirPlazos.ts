import { PlazosInvalidos } from '@/modules/retencion/domain/PlazosInvalidos.ts'
import {
  sonPlazosValidos,
  type PlazosRetencion,
} from '@/modules/retencion/domain/PlazosRetencion.ts'
import type { PoliticaRetencion } from '@/modules/retencion/domain/Retencion.ts'
import type { RetencionRepository } from './ports/RetencionRepository.ts'

interface Dependencias {
  readonly repositorio: RetencionRepository
}

export type DefinirPlazos = (plazos: PlazosRetencion) => Promise<PoliticaRetencion>

/**
 * Define los plazos por primera vez o cambia los vigentes. Si no son válidos lanza
 * `PlazosInvalidos` sin llamar al servidor: la política anterior queda intacta (HU-23).
 */
export function crearDefinirPlazos({ repositorio }: Dependencias): DefinirPlazos {
  return async (plazos) => {
    if (!sonPlazosValidos(plazos)) throw new PlazosInvalidos(plazos)
    return repositorio.guardarPlazos(plazos)
  }
}
