import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'

export interface ReporteGestionRepository {
  consultar(periodo: string, signal?: AbortSignal): Promise<ReporteGestion>
}
