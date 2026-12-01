import type { ReporteGestion } from './ReporteGestion.ts'

export function porcentajeDeAtencion({
  turnosEmitidos,
  turnosAtendidos,
}: Pick<ReporteGestion, 'turnosEmitidos' | 'turnosAtendidos'>): number | null {
  if (turnosEmitidos === 0) return null
  return Math.round((turnosAtendidos / turnosEmitidos) * 100)
}
