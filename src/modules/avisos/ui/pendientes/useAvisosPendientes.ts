import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { CLAVE_AVISOS } from './claves.ts'

/** El servidor revisa los lotes cada 12 horas: cada 5 minutos basta para no quedarse atrás. */
const CADA_CINCO_MINUTOS_MS = 5 * 60_000

/** Los lotes con avisos sin leer. Se vuelven a pedir solos y al regresar a la pestaña. */
export function useAvisosPendientes() {
  const { consultarAvisosPendientes } = useDependencias()

  return useQuery({
    queryKey: CLAVE_AVISOS,
    queryFn: ({ signal }) => consultarAvisosPendientes(signal),
    refetchInterval: CADA_CINCO_MINUTOS_MS,
    refetchOnWindowFocus: 'always',
  })
}
