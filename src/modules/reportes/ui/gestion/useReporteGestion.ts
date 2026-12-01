import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { periodoDe } from '@/modules/reportes/domain/periodoDeGestion.ts'
import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'

export interface ConsultaReporteGestion {
  readonly periodo: string
  cambiarPeriodo(periodo: string): void
  readonly estado: 'cargando' | 'error' | 'listo'
  readonly buscando: boolean
  readonly reporte: ReporteGestion | undefined
  readonly error: unknown
  reintentar(): void
}

export function useReporteGestion(): ConsultaReporteGestion {
  const { consultarReporteGestion } = useDependencias()
  const [periodo, setPeriodo] = useState(() => periodoDe(fechaDeHoy()))

  const consulta = useQuery({
    queryKey: ['reportes', 'gestion', periodo],
    queryFn: ({ signal }) => consultarReporteGestion(periodo, signal),
    placeholderData: keepPreviousData,
  })

  return {
    periodo,
    cambiarPeriodo: setPeriodo,
    estado: consulta.data === undefined ? (consulta.isError ? 'error' : 'cargando') : 'listo',
    buscando: consulta.isPlaceholderData,
    reporte: consulta.data,
    error: consulta.error,
    reintentar: () => void consulta.refetch(),
  }
}
