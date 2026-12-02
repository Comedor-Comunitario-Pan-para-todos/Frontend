import type { BalanceDonacionesRepository } from '@/modules/reportes/application/ports/BalanceDonacionesRepository.ts'
import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { esquemaBalanceDonaciones } from './respuestasBalanceDonaciones.ts'

const RUTA = '/reportes/trazabilidad'

export class BalanceDonacionesHttpRepository implements BalanceDonacionesRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  consultar(periodo: string, signal?: AbortSignal): Promise<BalanceDonaciones> {
    return this.#http.get(RUTA, { esquema: esquemaBalanceDonaciones, params: { periodo }, signal })
  }
}
