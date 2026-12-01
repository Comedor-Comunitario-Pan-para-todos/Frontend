import type {
  DatosDeExcepcion,
  ExcepcionEntrega,
  RegistroDeExcepcion,
} from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'

export interface ExcepcionesRepository {
  /** Las excepciones registradas hoy, en el orden en que las mande el servidor. */
  consultarDeHoy(): Promise<ExcepcionEntrega[]>
  /** Las Coordinadoras activas, que son quienes pueden autorizar una excepción (HU-19). */
  consultarAutorizadores(): Promise<Autorizador[]>
  /** Guarda la excepción. Lanza `TurnoConExcepcion` si el turno ya tenía una. */
  registrar(datos: DatosDeExcepcion): Promise<RegistroDeExcepcion>
}
