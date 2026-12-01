import type { ExcepcionesRepository } from '@/modules/excepciones/application/ports/ExcepcionesRepository.ts'
import type {
  DatosDeExcepcion,
  ExcepcionEntrega,
  RegistroDeExcepcion,
} from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import { TurnoConExcepcion } from '@/modules/excepciones/domain/TurnoConExcepcion.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import {
  esquemaAutorizadores,
  esquemaPaginaDeExcepciones,
  esquemaRegistro,
} from './respuestasExcepciones.ts'

const RUTA = '/excepciones-entrega'

/** Lo máximo que entrega el servidor por página. */
const POR_PAGINA = 100

/** 409: el turno ya tiene una excepción. */
const ESTADO_TURNO_CON_EXCEPCION = 409

export class ExcepcionesHttpRepository implements ExcepcionesRepository {
  readonly #http: HttpClient

  constructor(http: HttpClient) {
    this.#http = http
  }

  async consultarDeHoy(): Promise<ExcepcionEntrega[]> {
    const hoy = fechaDeHoy()
    const primera = await this.#pagina(hoy, 1)
    const excepciones = [...primera.excepciones]
    for (let pagina = 2; pagina <= primera.totalPaginas; pagina += 1) {
      excepciones.push(...(await this.#pagina(hoy, pagina)).excepciones)
    }
    return excepciones
  }

  consultarAutorizadores(): Promise<Autorizador[]> {
    return this.#http.get(`${RUTA}/autorizadores`, { esquema: esquemaAutorizadores })
  }

  async registrar(datos: DatosDeExcepcion): Promise<RegistroDeExcepcion> {
    const cuerpo = {
      turnoId: datos.idTurno,
      autorizadoPorUsuarioId: datos.idAutorizador,
      tipoExcepcion: datos.tipo,
      justificacion: datos.justificacion,
      cantidadRaciones: datos.cantidad,
    }
    try {
      return await this.#http.post(RUTA, cuerpo, { esquema: esquemaRegistro })
    } catch (error) {
      if (esErrorApi(error) && error.estado === ESTADO_TURNO_CON_EXCEPCION) {
        throw new TurnoConExcepcion(error)
      }
      throw error
    }
  }

  #pagina(fecha: string, pagina: number) {
    return this.#http.get(RUTA, {
      esquema: esquemaPaginaDeExcepciones,
      params: { desde: fecha, hasta: fecha, page: pagina, limit: POR_PAGINA },
    })
  }
}
