import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'
import { periodoDe } from '@/modules/reportes/domain/periodoDeGestion.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'

export interface ConsultaBalanceDonaciones {
  readonly periodo: string
  cambiarPeriodo(periodo: string): void
  readonly estado: 'cargando' | 'error' | 'listo'
  readonly buscando: boolean
  readonly reintentando: boolean
  readonly balance: BalanceDonaciones | undefined
  reintentar(): void
}

export function useBalanceDonaciones(): ConsultaBalanceDonaciones {
  const { consultarBalanceDonaciones } = useDependencias()
  const [periodo, setPeriodo] = useState(() => periodoDe(fechaDeHoy()))

  const consulta = useQuery({
    queryKey: ['reportes', 'balance', periodo],
    queryFn: ({ signal }) => consultarBalanceDonaciones(periodo, signal),
    placeholderData: keepPreviousData,
  })

  // Si el mes elegido falla, no se deja a la vista el balance del mes anterior.
  const balance = consulta.isError && consulta.isPlaceholderData ? undefined : consulta.data

  return {
    periodo,
    cambiarPeriodo: setPeriodo,
    estado: balance === undefined ? (consulta.isError ? 'error' : 'cargando') : 'listo',
    buscando: consulta.isPlaceholderData && !consulta.isError,
    reintentando: consulta.isFetching,
    balance,
    reintentar: () => void consulta.refetch(),
  }
}
