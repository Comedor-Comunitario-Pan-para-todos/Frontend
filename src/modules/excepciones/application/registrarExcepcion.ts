import type {
  DatosDeExcepcion,
  RegistroDeExcepcion,
} from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import { ExcepcionInvalida } from '@/modules/excepciones/domain/ExcepcionInvalida.ts'
import {
  erroresDeExcepcion,
  estaCompleta,
  limpiarJustificacion,
} from '@/modules/excepciones/domain/reglasDeExcepcion.ts'
import type { ExcepcionesRepository } from './ports/ExcepcionesRepository.ts'

interface Dependencias {
  readonly repositorio: ExcepcionesRepository
}

export type RegistrarExcepcion = (datos: DatosDeExcepcion) => Promise<RegistroDeExcepcion>

/**
 * Registra la entrega especial de un turno. Si le falta la justificación o quién la autorizó
 * lanza `ExcepcionInvalida` sin llamar al servidor (HU-19).
 */
export function crearRegistrarExcepcion({ repositorio }: Dependencias): RegistrarExcepcion {
  return async (datos) => {
    if (!estaCompleta(datos)) throw new ExcepcionInvalida(erroresDeExcepcion(datos))
    return repositorio.registrar({
      ...datos,
      justificacion: limpiarJustificacion(datos.justificacion),
    })
  }
}
