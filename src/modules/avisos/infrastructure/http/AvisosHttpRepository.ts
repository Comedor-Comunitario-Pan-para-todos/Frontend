import type { AvisosRepository } from '@/modules/avisos/application/ports/AvisosRepository.ts'
import type { AvisoDeVencimiento } from '@/modules/avisos/domain/AvisoDeVencimiento.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { esquemaPaginaDeAvisos } from './respuestasAvisos.ts'

const RUTA = '/notificaciones'

/** El servidor no pone tope: se piden de a 100 para no traer páginas enormes. */
const POR_PAGINA = 100

/** 404: el aviso ya no existe, así que no queda nada por marcar. */
const ESTADO_NO_ENCONTRADO = 404

export class AvisosHttpRepository implements AvisosRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  async consultarSinLeer(signal?: AbortSignal): Promise<AvisoDeVencimiento[]> {
    const primera = await this.#pagina(1, signal)
    const avisos = [...primera.avisos]
    for (let pagina = 2; pagina <= primera.totalPaginas; pagina += 1) {
      avisos.push(...(await this.#pagina(pagina, signal)).avisos)
    }
    return avisos
  }

  async marcarLeido(id: string): Promise<void> {
    try {
      await this.#http.patch(`${RUTA}/${encodeURIComponent(id)}/leida`)
    } catch (error) {
      if (esErrorApi(error) && error.estado === ESTADO_NO_ENCONTRADO) return
      throw error
    }
  }

  #pagina(pagina: number, signal?: AbortSignal) {
    return this.#http.get(RUTA, {
      esquema: esquemaPaginaDeAvisos,
      params: { leida: false, page: pagina, limit: POR_PAGINA },
      signal,
    })
  }
}
