import type { UnidadDeMedida } from '@/modules/inventario/domain/unidadDeMedida.ts'

export interface AsistenciaDiaria {
  readonly fecha: string
  readonly turnosEmitidos: number
  readonly turnosAtendidos: number
}

export interface DescartePorUnidad {
  readonly unidad: UnidadDeMedida
  readonly cantidad: number
}

export interface ReporteGestion {
  readonly periodo: string
  readonly turnosEmitidos: number
  readonly turnosAtendidos: number
  readonly diasAtencion: number
  readonly descartesRegistrados: number
  readonly actasAutorizadas: number
  readonly asistenciaDiaria: readonly AsistenciaDiaria[]
  readonly descartesPorUnidad: readonly DescartePorUnidad[]
}
