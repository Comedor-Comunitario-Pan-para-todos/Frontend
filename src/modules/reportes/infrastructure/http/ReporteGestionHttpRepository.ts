import type { ReporteGestionRepository } from '@/modules/reportes/application/ports/ReporteGestionRepository.ts'
import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { esquemaReporteGestion } from './respuestasReporteGestion.ts'

const RUTA = '/reportes/gestion'

export class ReporteGestionHttpRepository implements ReporteGestionRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  consultar(periodo: string, signal?: AbortSignal): Promise<ReporteGestion> {
    return this.#http.get(RUTA, { esquema: esquemaReporteGestion, params: { periodo }, signal })
  }
}
