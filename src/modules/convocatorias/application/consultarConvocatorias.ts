import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { proximas } from '@/modules/convocatorias/domain/convocatoriasPorDia.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
  readonly hoy: () => string
}

export type ConsultarConvocatorias = () => Promise<Convocatoria[]>

/** Trae las convocatorias de hoy en adelante, la más próxima primero. */
export function crearConsultarConvocatorias({
  repositorio,
  hoy,
}: Dependencias): ConsultarConvocatorias {
  return async () => {
    const desde = hoy()
    return proximas(await repositorio.consultarDesde(desde), desde)
  }
}
