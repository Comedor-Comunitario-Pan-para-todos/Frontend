import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { ACTUALIZACION_DE_CUPOS, CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'

/** Los puestos ya repartidos en un turno. Se refrescan con los cupos. */
export function usePuestosDelTurno(idConvocatoria: string) {
  const { consultarPuestosDelTurno } = useDependencias()

  return useQuery({
    ...ACTUALIZACION_DE_CUPOS,
    queryKey: [...CLAVE_CONVOCATORIAS, 'puestos', idConvocatoria],
    queryFn: () => consultarPuestosDelTurno(idConvocatoria),
  })
}
