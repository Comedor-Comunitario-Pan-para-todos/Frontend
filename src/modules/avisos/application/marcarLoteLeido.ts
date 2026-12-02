import type { LoteConAviso } from '@/modules/avisos/domain/avisosPendientes.ts'
import type { AvisosRepository } from './ports/AvisosRepository.ts'

interface Dependencias {
  readonly repositorio: AvisosRepository
}

export type MarcarLoteLeido = (lote: Pick<LoteConAviso, 'idsDeAvisos'>) => Promise<void>

/** Marca como leídos todos los avisos del lote, para que deje de salir en la campana. */
export function crearMarcarLoteLeido({ repositorio }: Dependencias): MarcarLoteLeido {
  return async ({ idsDeAvisos }) => {
    await Promise.all(idsDeAvisos.map((id) => repositorio.marcarLeido(id)))
  }
}
