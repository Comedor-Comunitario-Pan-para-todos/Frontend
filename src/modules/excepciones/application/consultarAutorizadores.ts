import type { Autorizador } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import type { ExcepcionesRepository } from './ports/ExcepcionesRepository.ts'

interface Dependencias {
  readonly repositorio: ExcepcionesRepository
}

export type ConsultarAutorizadores = () => Promise<Autorizador[]>

/** Trae las Coordinadoras que pueden autorizar, en orden alfabético para encontrarlas rápido. */
export function crearConsultarAutorizadores({ repositorio }: Dependencias): ConsultarAutorizadores {
  return async () => {
    const autorizadores = await repositorio.consultarAutorizadores()
    return [...autorizadores].sort((a, b) => a.nombreCompleto.localeCompare(b.nombreCompleto, 'es'))
  }
}
