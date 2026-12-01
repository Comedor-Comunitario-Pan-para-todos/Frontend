import type {
  CriteriosDescartes,
  DescartesRepository,
  PaginaDeDescartes,
} from '@/modules/descartes/application/ports/DescartesRepository.ts'
import type { DatosDeDescarte } from '@/modules/descartes/domain/DatosDeDescarte.ts'
import type { Descarte } from '@/modules/descartes/domain/Descarte.ts'
import { ExistenciaInsuficiente } from '@/modules/descartes/domain/ExistenciaInsuficiente.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { esquemaDescarte, esquemaPaginaDeDescartes } from './respuestasDescartes.ts'

const RUTA = '/descartes'

export class DescartesHttpRepository implements DescartesRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  consultar(
    { motivo, desde, hasta, pagina, porPagina }: CriteriosDescartes,
    signal?: AbortSignal,
  ): Promise<PaginaDeDescartes> {
    return this.#http.get(RUTA, {
      esquema: esquemaPaginaDeDescartes,
      params: {
        page: pagina,
        limit: porPagina,
        motivo: motivo ?? undefined,
        desde: desde ?? undefined,
        hasta: hasta ?? undefined,
      },
      signal,
    })
  }

  async registrar(datos: DatosDeDescarte): Promise<Descarte> {
    const cuerpo = {
      loteId: datos.idLote,
      cantidad: datos.cantidad,
      motivo: datos.motivo,
      evaluadoPor: datos.evaluadoPor ?? undefined,
      autorizadoPorUsuarioId: datos.idAutorizador,
    }
    try {
      return await this.#http.post(RUTA, cuerpo, { esquema: esquemaDescarte })
    } catch (error) {
      if (esErrorApi(error) && error.tipo === 'conflicto') throw new ExistenciaInsuficiente(error)
      throw error
    }
  }
}
