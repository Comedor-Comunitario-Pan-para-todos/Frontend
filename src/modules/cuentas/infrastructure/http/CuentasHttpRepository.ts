import type {
  CriteriosCuentas,
  CuentasRepository,
  PaginaDeCuentas,
} from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { aParametrosDeConsulta } from './peticionesCuentas.ts'
import { esquemaPaginaDeCuentas } from './respuestasCuentas.ts'

const RUTA = '/usuarios'

export class CuentasHttpRepository implements CuentasRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  consultar(criterios: CriteriosCuentas, signal?: AbortSignal): Promise<PaginaDeCuentas> {
    return this.#http.get(RUTA, {
      esquema: esquemaPaginaDeCuentas,
      params: aParametrosDeConsulta(criterios),
      signal,
    })
  }
}
