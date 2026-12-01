import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { ACTUALIZACION_DE_CUPOS, CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'

/** Una convocatoria con quiénes confirmaron y quiénes cancelaron. */
export function useDetalleDeConvocatoria(idConvocatoria: string) {
  const { consultarDetalleDeConvocatoria } = useDependencias()

  return useQuery({
    ...ACTUALIZACION_DE_CUPOS,
    queryKey: [...CLAVE_CONVOCATORIAS, 'detalle', idConvocatoria],
    queryFn: () => consultarDetalleDeConvocatoria(idConvocatoria),
  })
}
