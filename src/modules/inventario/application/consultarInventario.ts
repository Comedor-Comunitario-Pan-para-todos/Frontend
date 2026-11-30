import {
  FILTRO_INICIAL,
  type FiltroInventario,
} from '@/modules/inventario/domain/filtroInventario.ts'
import type { InventarioRepository, PaginaDeLotes } from './ports/InventarioRepository.ts'

interface Dependencias {
  readonly repositorio: InventarioRepository
}

export type ConsultarInventario = (
  filtro?: FiltroInventario,
  signal?: AbortSignal,
) => Promise<PaginaDeLotes>

export const LOTES_POR_PAGINA = 10

export function crearConsultarInventario({ repositorio }: Dependencias): ConsultarInventario {
  return (filtro = FILTRO_INICIAL, signal) =>
    repositorio.consultar(
      {
        ...filtro,
        busqueda: filtro.busqueda.replace(/\s+/g, ' ').trim(),
        porPagina: LOTES_POR_PAGINA,
      },
      signal,
    )
}
