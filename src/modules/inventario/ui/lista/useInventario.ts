import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { PaginaDeLotes } from '@/modules/inventario/application/ports/InventarioRepository.ts'
import { FILTRO_INICIAL } from '@/modules/inventario/domain/filtroInventario.ts'

export interface ListaDeLotes {
  readonly estado: 'cargando' | 'error' | 'listo'
  readonly pagina: PaginaDeLotes | undefined
  readonly error: unknown
  reintentar(): void
}

export function useInventario(): ListaDeLotes {
  const { consultarInventario } = useDependencias()
  const filtro = FILTRO_INICIAL

  const consulta = useQuery({
    queryKey: ['inventario', 'lista', filtro],
    queryFn: ({ signal }) => consultarInventario(filtro, signal),
  })

  return {
    estado: consulta.data === undefined ? (consulta.isError ? 'error' : 'cargando') : 'listo',
    pagina: consulta.data,
    error: consulta.error,
    reintentar: () => void consulta.refetch(),
  }
}
