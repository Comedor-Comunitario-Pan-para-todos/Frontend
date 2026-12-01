import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { ACTUALIZACION_DE_CUPOS, CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'

/** Las convocatorias de hoy en adelante y lo que el voluntario ha respondido. */
export function useConvocatoriasDelVoluntario() {
  const { consultarConvocatoriasDelVoluntario } = useDependencias()

  return useQuery({
    ...ACTUALIZACION_DE_CUPOS,
    queryKey: [...CLAVE_CONVOCATORIAS, 'voluntario'],
    queryFn: () => consultarConvocatoriasDelVoluntario(),
  })
}
