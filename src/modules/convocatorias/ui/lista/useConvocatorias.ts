import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { ACTUALIZACION_DE_CUPOS, CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'

/** Las convocatorias de hoy en adelante, como las ve la Coordinadora. */
export function useConvocatorias() {
  const { consultarConvocatorias } = useDependencias()

  return useQuery({
    ...ACTUALIZACION_DE_CUPOS,
    queryKey: [...CLAVE_CONVOCATORIAS, 'publicadas'],
    queryFn: () => consultarConvocatorias(),
  })
}
