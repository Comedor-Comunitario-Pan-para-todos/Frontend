import { recientesPrimero } from '@/modules/retencion/domain/historial.ts'
import type { Retencion } from '@/modules/retencion/domain/Retencion.ts'
import type { RetencionRepository } from './ports/RetencionRepository.ts'

interface Dependencias {
  readonly repositorio: RetencionRepository
}

export type ConsultarRetencion = () => Promise<Retencion>

/** Trae la política vigente y el historial con lo último de primero. */
export function crearConsultarRetencion({ repositorio }: Dependencias): ConsultarRetencion {
  return async () => {
    const retencion = await repositorio.consultar()
    return { ...retencion, historial: recientesPrimero(retencion.historial) }
  }
}
