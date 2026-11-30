import type { PlazosRetencion } from '@/modules/retencion/domain/PlazosRetencion.ts'
import type { PoliticaRetencion, Retencion } from '@/modules/retencion/domain/Retencion.ts'

export interface RetencionRepository {
  /** Los plazos vigentes y el historial, en el orden en que los mande el servidor. */
  consultar(): Promise<Retencion>
  /** Cambia los dos plazos a la vez y devuelve la política tal como quedó guardada. */
  guardarPlazos(plazos: PlazosRetencion): Promise<PoliticaRetencion>
}
