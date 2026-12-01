import { FILTRO_INICIAL, type FiltroDescartes } from '@/modules/descartes/domain/filtroDescartes.ts'
import type { DescartesRepository, PaginaDeDescartes } from './ports/DescartesRepository.ts'

interface Dependencias {
  readonly repositorio: DescartesRepository
}

export type ConsultarDescartes = (
  filtro?: FiltroDescartes,
  signal?: AbortSignal,
) => Promise<PaginaDeDescartes>

export const DESCARTES_POR_PAGINA = 10

function ordenarRango({ desde, hasta, ...resto }: FiltroDescartes): FiltroDescartes {
  if (desde !== null && hasta !== null && desde > hasta) {
    return { ...resto, desde: hasta, hasta: desde }
  }
  return { ...resto, desde, hasta }
}

export function crearConsultarDescartes({ repositorio }: Dependencias): ConsultarDescartes {
  return (filtro = FILTRO_INICIAL, signal) =>
    repositorio.consultar({ ...ordenarRango(filtro), porPagina: DESCARTES_POR_PAGINA }, signal)
}
