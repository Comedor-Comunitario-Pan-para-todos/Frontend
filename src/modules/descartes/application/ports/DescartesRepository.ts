import type { DatosDeDescarte } from '@/modules/descartes/domain/DatosDeDescarte.ts'
import type { Descarte } from '@/modules/descartes/domain/Descarte.ts'
import type { FiltroDescartes } from '@/modules/descartes/domain/filtroDescartes.ts'

export interface CriteriosDescartes extends FiltroDescartes {
  readonly porPagina: number
}

export interface PaginaDeDescartes {
  readonly descartes: readonly Descarte[]
  readonly total: number
  readonly pagina: number
  readonly totalPaginas: number
}

export interface DescartesRepository {
  consultar(criterios: CriteriosDescartes, signal?: AbortSignal): Promise<PaginaDeDescartes>
  registrar(datos: DatosDeDescarte): Promise<Descarte>
}
