import type { ReporteDeIncidente } from './ReporteDeIncidente.ts'

export interface IncidenteDeFrio extends ReporteDeIncidente {
  readonly id: string
  readonly registradoEn: string
}
