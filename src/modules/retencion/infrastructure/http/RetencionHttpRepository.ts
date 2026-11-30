import type { RetencionRepository } from '@/modules/retencion/application/ports/RetencionRepository.ts'
import type { PlazosRetencion } from '@/modules/retencion/domain/PlazosRetencion.ts'
import type { PoliticaRetencion, Retencion } from '@/modules/retencion/domain/Retencion.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { esquemaPolitica, esquemaRetencion } from './respuestasRetencion.ts'

const RUTA = '/retencion'

export class RetencionHttpRepository implements RetencionRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  consultar(): Promise<Retencion> {
    return this.#http.get(RUTA, { esquema: esquemaRetencion })
  }

  guardarPlazos({ diasBasicos, diasSensibles }: PlazosRetencion): Promise<PoliticaRetencion> {
    // El servidor rechaza los campos que no conoce: se envían solo los dos plazos.
    return this.#http.put(RUTA, { diasBasicos, diasSensibles }, { esquema: esquemaPolitica })
  }
}
