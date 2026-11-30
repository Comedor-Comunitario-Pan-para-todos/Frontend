import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'

export const CLAVE_EXCEPCIONES_DE_HOY = ['excepciones', 'hoy'] as const

/** Las excepciones de hoy, con la última registrada de primero. */
export function useExcepcionesDeHoy() {
  const { consultarExcepcionesDeHoy } = useDependencias()

  return useQuery({
    queryKey: CLAVE_EXCEPCIONES_DE_HOY,
    queryFn: () => consultarExcepcionesDeHoy(),
  })
}
