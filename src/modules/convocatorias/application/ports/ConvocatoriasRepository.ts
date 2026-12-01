import type {
  Convocatoria,
  DatosDeConvocatoria,
} from '@/modules/convocatorias/domain/Convocatoria.ts'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'

export interface ConvocatoriasRepository {
  /** Todas las publicadas desde esa fecha (AAAA-MM-DD), en el orden en que las mande el servidor. */
  consultarDesde(fecha: string): Promise<Convocatoria[]>
  consultar(idConvocatoria: string): Promise<Convocatoria>
  /** Guarda la convocatoria. Lanza `ConvocatoriaRepetida` si ya hay una para esa fecha y franja. */
  publicar(datos: DatosDeConvocatoria): Promise<Convocatoria>
  /** Quiénes respondieron a la convocatoria: confirmados y cancelados. Solo para la Coordinadora. */
  consultarRespuestas(idConvocatoria: string): Promise<Disponibilidad[]>
  /** Lo que ha respondido el voluntario que tiene la sesión abierta. */
  consultarMisRespuestas(): Promise<Disponibilidad[]>
  /** Confirma el turno del voluntario. Lanza `SinCupo` si ya no recibe más personas. */
  confirmar(idConvocatoria: string): Promise<void>
  /** Libera el cupo que ocupaba esa respuesta y guarda el motivo. */
  cancelar(idDisponibilidad: string, motivo: string): Promise<void>
}
