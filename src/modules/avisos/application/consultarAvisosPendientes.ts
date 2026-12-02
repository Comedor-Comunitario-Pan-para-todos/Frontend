import { separarAvisos, type AvisosPendientes } from '@/modules/avisos/domain/avisosPendientes.ts'
import type { AvisosRepository } from './ports/AvisosRepository.ts'

interface Dependencias {
  readonly repositorio: AvisosRepository
  readonly hoy: () => string
}

export type ConsultarAvisosPendientes = (signal?: AbortSignal) => Promise<AvisosPendientes>

/** Trae los lotes con avisos sin leer, separados en vencidos y por vencer. */
export function crearConsultarAvisosPendientes({
  repositorio,
  hoy,
}: Dependencias): ConsultarAvisosPendientes {
  return async (signal) => separarAvisos(await repositorio.consultarSinLeer(signal), hoy())
}
