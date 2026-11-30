import type { FiltroInventario } from '@/modules/inventario/domain/filtroInventario.ts'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import type { NuevoLote } from '@/modules/inventario/domain/NuevoLote.ts'

export interface CriteriosInventario extends FiltroInventario {
  readonly porPagina: number
}

export interface PaginaDeLotes {
  readonly lotes: readonly Lote[]
  readonly total: number
  readonly pagina: number
  readonly totalPaginas: number
}

export interface InventarioRepository {
  consultar(criterios: CriteriosInventario, signal?: AbortSignal): Promise<PaginaDeLotes>
  registrar(lote: NuevoLote): Promise<Lote>
}
