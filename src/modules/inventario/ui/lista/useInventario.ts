import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { PaginaDeLotes } from '@/modules/inventario/application/ports/InventarioRepository.ts'
import type { EstadoDeLote } from '@/modules/inventario/domain/estadoDeLote.ts'
import { useValorRetrasado } from '@/shared/ui/useValorRetrasado.ts'

const RETRASO_BUSQUEDA_MS = 300

export interface ListaDeLotes {
  readonly texto: string
  cambiarTexto(texto: string): void
  readonly textoBuscado: string
  readonly estadoBuscado: EstadoDeLote | null
  cambiarEstadoBuscado(estado: EstadoDeLote | null): void
  readonly soloProximosAVencer: boolean
  cambiarSoloProximosAVencer(solo: boolean): void
  readonly conFiltros: boolean
  quitarFiltros(): void
  readonly estado: 'cargando' | 'error' | 'listo'
  readonly buscando: boolean
  readonly pagina: PaginaDeLotes | undefined
  readonly error: unknown
  reintentar(): void
  irAPagina(pagina: number): void
}

export function useInventario(): ListaDeLotes {
  const { consultarInventario } = useDependencias()
  const [texto, setTexto] = useState('')
  const [estadoBuscado, setEstadoBuscado] = useState<EstadoDeLote | null>(null)
  const [soloProximosAVencer, setSoloProximosAVencer] = useState(false)
  const escrito = texto.trim()
  const retrasado = useValorRetrasado(escrito, RETRASO_BUSQUEDA_MS)
  const textoBuscado = escrito === '' ? '' : retrasado
  const filtros = JSON.stringify([textoBuscado, estadoBuscado, soloProximosAVencer])
  const [paginaElegida, setPaginaElegida] = useState({ filtros, numero: 1 })
  const numeroDePagina = paginaElegida.filtros === filtros ? paginaElegida.numero : 1
  const filtro = {
    busqueda: textoBuscado,
    estado: estadoBuscado,
    soloProximosAVencer,
    pagina: numeroDePagina,
  }

  const consulta = useQuery({
    queryKey: ['inventario', 'lista', filtro],
    queryFn: ({ signal }) => consultarInventario(filtro, signal),
    placeholderData: keepPreviousData,
  })

  return {
    texto,
    cambiarTexto: setTexto,
    textoBuscado,
    estadoBuscado,
    cambiarEstadoBuscado: setEstadoBuscado,
    soloProximosAVencer,
    cambiarSoloProximosAVencer: setSoloProximosAVencer,
    conFiltros: estadoBuscado !== null || soloProximosAVencer,
    quitarFiltros: () => {
      setEstadoBuscado(null)
      setSoloProximosAVencer(false)
    },
    estado: consulta.data === undefined ? (consulta.isError ? 'error' : 'cargando') : 'listo',
    buscando: escrito !== textoBuscado || consulta.isPlaceholderData,
    pagina: consulta.data,
    error: consulta.error,
    reintentar: () => void consulta.refetch(),
    irAPagina: (numero) => setPaginaElegida({ filtros, numero }),
  }
}
