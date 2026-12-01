import type { ConvocatoriasRepository } from '@/modules/convocatorias/application/ports/ConvocatoriasRepository.ts'
import type {
  Convocatoria,
  DatosDeConvocatoria,
} from '@/modules/convocatorias/domain/Convocatoria.ts'
import { ConvocatoriaRepetida } from '@/modules/convocatorias/domain/ConvocatoriaRepetida.ts'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { SinCupo } from '@/modules/convocatorias/domain/SinCupo.ts'
import { esErrorApi, type TipoErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import {
  esquemaConvocatoria,
  esquemaDisponibilidades,
  esquemaPaginaDeConvocatorias,
} from './respuestasConvocatorias.ts'

const RUTA_CONVOCATORIAS = '/voluntariado/convocatorias'
const RUTA_DISPONIBILIDAD = '/voluntariado/disponibilidad'

/** Lo máximo que entrega el servidor por página. */
const POR_PAGINA = 100

function esDeTipo(error: unknown, tipo: TipoErrorApi): boolean {
  return esErrorApi(error) && error.tipo === tipo
}

export class ConvocatoriasHttpRepository implements ConvocatoriasRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  async consultarDesde(fecha: string): Promise<Convocatoria[]> {
    const primera = await this.#pagina(fecha, 1)
    const convocatorias = [...primera.convocatorias]
    for (let pagina = 2; pagina <= primera.totalPaginas; pagina += 1) {
      convocatorias.push(...(await this.#pagina(fecha, pagina)).convocatorias)
    }
    return convocatorias
  }

  consultar(idConvocatoria: string): Promise<Convocatoria> {
    return this.#http.get(`${RUTA_CONVOCATORIAS}/${encodeURIComponent(idConvocatoria)}`, {
      esquema: esquemaConvocatoria,
    })
  }

  async publicar(datos: DatosDeConvocatoria): Promise<Convocatoria> {
    const cuerpo = {
      fecha: datos.fecha,
      franjaHoraria: datos.franja,
      horaInicio: datos.horaInicio,
      horaFin: datos.horaFin,
      cuposTotales: datos.cupos,
    }
    try {
      return await this.#http.post(RUTA_CONVOCATORIAS, cuerpo, { esquema: esquemaConvocatoria })
    } catch (error) {
      // El único choque posible al publicar es la fecha y la franja.
      if (esDeTipo(error, 'conflicto')) throw new ConvocatoriaRepetida(error)
      throw error
    }
  }

  consultarRespuestas(idConvocatoria: string): Promise<Disponibilidad[]> {
    return this.#http.get(RUTA_DISPONIBILIDAD, {
      esquema: esquemaDisponibilidades,
      params: { convocatoriaId: idConvocatoria },
    })
  }

  // Sin convocatoria, el servidor solo le devuelve al voluntario lo suyo.
  consultarMisRespuestas(): Promise<Disponibilidad[]> {
    return this.#http.get(RUTA_DISPONIBILIDAD, { esquema: esquemaDisponibilidades })
  }

  async confirmar(idConvocatoria: string): Promise<void> {
    // Las observaciones vacías borran el motivo de quien había cancelado y vuelve a confirmar.
    const cuerpo = { convocatoriaId: idConvocatoria, observaciones: '' }
    try {
      await this.#http.post(RUTA_DISPONIBILIDAD, cuerpo)
    } catch (error) {
      // 409: ya estaba confirmado, que es lo que se quería.
      if (esDeTipo(error, 'conflicto')) return
      // 400: la convocatoria se llenó o dejó de recibir personas.
      if (esDeTipo(error, 'validacion')) throw new SinCupo(error)
      throw error
    }
  }

  async cancelar(idDisponibilidad: string, motivo: string): Promise<void> {
    const ruta = `${RUTA_DISPONIBILIDAD}/${encodeURIComponent(idDisponibilidad)}/cancelar`
    await this.#http.patch(ruta, { motivo })
  }

  #pagina(desde: string, pagina: number) {
    return this.#http.get(RUTA_CONVOCATORIAS, {
      esquema: esquemaPaginaDeConvocatorias,
      params: { desde, page: pagina, limit: POR_PAGINA },
    })
  }
}
