import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import type { IncidenteDeFrio } from '@/modules/cadenaFrio/domain/IncidenteDeFrio.ts'
import type { ReporteDeIncidente } from '@/modules/cadenaFrio/domain/ReporteDeIncidente.ts'

export interface CadenaFrioRepository {
  listarEquipos(signal?: AbortSignal): Promise<EquipoDeFrio[]>
  registrar(reporte: ReporteDeIncidente): Promise<IncidenteDeFrio>
}
