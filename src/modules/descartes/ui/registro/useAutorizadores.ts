import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'

export function useAutorizadores() {
  const { consultarAutorizadores } = useDependencias()

  return useQuery({
    queryKey: ['autorizadores'],
    queryFn: () => consultarAutorizadores(),
  })
}
