import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'

/** Las Coordinadoras activas, que son quienes pueden autorizar una excepción. */
export function useAutorizadores() {
  const { consultarAutorizadores } = useDependencias()

  return useQuery({
    queryKey: ['excepciones', 'autorizadores'],
    queryFn: () => consultarAutorizadores(),
  })
}
