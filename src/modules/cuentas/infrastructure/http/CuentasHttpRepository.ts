import type {
  CriteriosCuentas,
  CuentasRepository,
  PaginaDeCuentas,
} from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { CorreoEnUso } from '@/modules/cuentas/domain/CorreoEnUso.ts'
import type { DatosDeCuenta } from '@/modules/cuentas/domain/DatosDeCuenta.ts'
import type { NuevaCuenta } from '@/modules/cuentas/domain/NuevaCuenta.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import type { HttpClient } from '@/shared/infrastructure/http/HttpClient.ts'
import { aCuerpoDeCreacion, aParametrosDeConsulta } from './peticionesCuentas.ts'
import { esquemaCuenta, esquemaPaginaDeCuentas } from './respuestasCuentas.ts'

const RUTA = '/usuarios'

function rutaDe(id: string): string {
  return `${RUTA}/${encodeURIComponent(id)}`
}

function comoCorreoEnUso(error: unknown): unknown {
  if (!esErrorApi(error) || error.tipo !== 'conflicto') return error
  const porCorreo = error.mensajesServidor.some((mensaje) => /correo/i.test(mensaje))
  return porCorreo ? new CorreoEnUso(error) : error
}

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

  async crear(cuenta: NuevaCuenta): Promise<Cuenta> {
    try {
      return await this.#http.post(RUTA, aCuerpoDeCreacion(cuenta), { esquema: esquemaCuenta })
    } catch (error) {
      throw comoCorreoEnUso(error)
    }
  }

  async editar(id: string, cambios: Partial<DatosDeCuenta>): Promise<Cuenta> {
    try {
      return await this.#http.patch(rutaDe(id), cambios, { esquema: esquemaCuenta })
    } catch (error) {
      throw comoCorreoEnUso(error)
    }
  }

  desactivar(id: string): Promise<Cuenta> {
    return this.#http.patch(`${rutaDe(id)}/desactivar`, undefined, { esquema: esquemaCuenta })
  }

  activar(id: string): Promise<Cuenta> {
    return this.#http.patch(`${rutaDe(id)}/activar`, undefined, { esquema: esquemaCuenta })
  }
}
