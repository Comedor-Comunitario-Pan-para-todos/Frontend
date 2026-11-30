import type { ExcepcionEntrega } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import { recientesPrimero } from '@/modules/excepciones/domain/excepcionesDelDia.ts'
import type { ExcepcionesRepository } from './ports/ExcepcionesRepository.ts'

interface Dependencias {
  readonly repositorio: ExcepcionesRepository
}

export type ConsultarExcepcionesDeHoy = () => Promise<ExcepcionEntrega[]>

/** Trae las excepciones de hoy con la última registrada de primero. */
export function crearConsultarExcepcionesDeHoy({
  repositorio,
}: Dependencias): ConsultarExcepcionesDeHoy {
  return async () => recientesPrimero(await repositorio.consultarDeHoy())
}
