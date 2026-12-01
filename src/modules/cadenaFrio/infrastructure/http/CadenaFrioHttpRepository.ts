import type { CadenaFrioRepository } from '@/modules/cadenaFrio/application/ports/CadenaFrioRepository.ts'
import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import { EquipoNoDisponible } from '@/modules/cadenaFrio/domain/EquipoNoDisponible.ts'
import type { IncidenteDeFrio } from '@/modules/cadenaFrio/domain/IncidenteDeFrio.ts'
import type { ReporteDeIncidente } from '@/modules/cadenaFrio/domain/ReporteDeIncidente.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { esquemaEquipos, esquemaIncidente } from './respuestasCadenaFrio.ts'

export class CadenaFrioHttpRepository implements CadenaFrioRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  listarEquipos(signal?: AbortSignal): Promise<EquipoDeFrio[]> {
    return this.#http.get('/equipos-refrigeracion', { esquema: esquemaEquipos, signal })
  }

  async registrar(reporte: ReporteDeIncidente): Promise<IncidenteDeFrio> {
    const cuerpo = {
      equipoId: reporte.idEquipo,
      temperaturaObservada: reporte.temperatura,
      minutosTranscurridos: reporte.minutos,
      insumosAfectados: reporte.insumosAfectados,
      accionCorrectiva: reporte.accionCorrectiva,
    }
    try {
      return await this.#http.post('/incidentes-cadena-frio', cuerpo, { esquema: esquemaIncidente })
    } catch (error) {
      if (esErrorApi(error) && error.tipo === 'no-encontrado') throw new EquipoNoDisponible(error)
      throw error
    }
  }
}
