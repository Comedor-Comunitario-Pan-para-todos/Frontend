import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'

export const CLAVE_RETENCION = ['retencion'] as const

/** Los plazos vigentes y el historial de cambios y revisiones. */
export function useRetencion() {
  const { consultarRetencion } = useDependencias()

  return useQuery({ queryKey: CLAVE_RETENCION, queryFn: () => consultarRetencion() })
}
