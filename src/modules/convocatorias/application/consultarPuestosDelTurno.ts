import type { Asignacion } from '@/modules/convocatorias/domain/Asignacion.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
}

export type ConsultarPuestosDelTurno = (idConvocatoria: string) => Promise<Asignacion[]>

/**
 * Trae los puestos repartidos en un turno (RF-14). Va aparte del detalle para que, si fallan,
 * la Coordinadora siga viendo quién confirmó.
 */
export function crearConsultarPuestosDelTurno({
  repositorio,
}: Dependencias): ConsultarPuestosDelTurno {
  return (idConvocatoria) => repositorio.consultarPuestos(idConvocatoria)
}
