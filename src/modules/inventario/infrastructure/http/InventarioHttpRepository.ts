import type {
  CriteriosInventario,
  InventarioRepository,
  PaginaDeLotes,
} from '@/modules/inventario/application/ports/InventarioRepository.ts'
import { CodigoDeLoteEnUso } from '@/modules/inventario/domain/CodigoDeLoteEnUso.ts'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import type { NuevoLote } from '@/modules/inventario/domain/NuevoLote.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { aCuerpoDeRegistro, aParametrosDeConsulta } from './peticionesInventario.ts'
import { esquemaLote, esquemaPaginaDeLotes } from './respuestasInventario.ts'

const RUTA = '/inventario/lotes'

export class InventarioHttpRepository implements InventarioRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  consultar(criterios: CriteriosInventario, signal?: AbortSignal): Promise<PaginaDeLotes> {
    return this.#http.get(RUTA, {
      esquema: esquemaPaginaDeLotes,
      params: aParametrosDeConsulta(criterios),
      signal,
    })
  }

  async registrar(lote: NuevoLote): Promise<Lote> {
    try {
      return await this.#http.post(RUTA, aCuerpoDeRegistro(lote), { esquema: esquemaLote })
    } catch (error) {
      // El único choque posible al registrar es un código de lote repetido.
      if (esErrorApi(error) && error.tipo === 'conflicto') throw new CodigoDeLoteEnUso(error)
      throw error
    }
  }
}
