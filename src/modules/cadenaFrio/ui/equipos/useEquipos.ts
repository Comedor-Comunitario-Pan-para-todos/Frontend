import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'

export const CLAVE_EQUIPOS = ['cadenaFrio', 'equipos'] as const

export function useEquipos() {
  const { consultarEquipos } = useDependencias()
  return useQuery({
    queryKey: CLAVE_EQUIPOS,
    queryFn: ({ signal }) => consultarEquipos(signal),
  })
}
