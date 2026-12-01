import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { PaginaDeDescartes } from '@/modules/descartes/application/ports/DescartesRepository.ts'
import type { MotivoDeDescarte } from '@/modules/descartes/domain/motivoDeDescarte.ts'

export interface HistorialDescartes {
  readonly motivo: MotivoDeDescarte | null
  cambiarMotivo(motivo: MotivoDeDescarte | null): void
  readonly desde: string
  cambiarDesde(fecha: string): void
  readonly hasta: string
  cambiarHasta(fecha: string): void
  readonly conFiltros: boolean
  quitarFiltros(): void
  readonly estado: 'cargando' | 'error' | 'listo'
  readonly buscando: boolean
  readonly pagina: PaginaDeDescartes | undefined
  readonly error: unknown
  reintentar(): void
  irAPagina(pagina: number): void
}

export function useHistorialDescartes(): HistorialDescartes {
  const { consultarDescartes } = useDependencias()
  const [motivo, setMotivo] = useState<MotivoDeDescarte | null>(null)
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')
  const filtros = JSON.stringify([motivo, desde, hasta])
  const [paginaElegida, setPaginaElegida] = useState({ filtros, numero: 1 })
  const numeroDePagina = paginaElegida.filtros === filtros ? paginaElegida.numero : 1
  const filtro = {
    motivo,
    desde: desde === '' ? null : desde,
    hasta: hasta === '' ? null : hasta,
    pagina: numeroDePagina,
  }

  const consulta = useQuery({
    queryKey: ['descartes', 'lista', filtro],
    queryFn: ({ signal }) => consultarDescartes(filtro, signal),
    placeholderData: keepPreviousData,
  })

  return {
    motivo,
    cambiarMotivo: setMotivo,
    desde,
    cambiarDesde: setDesde,
    hasta,
    cambiarHasta: setHasta,
    conFiltros: motivo !== null || desde !== '' || hasta !== '',
    quitarFiltros: () => {
      setMotivo(null)
      setDesde('')
      setHasta('')
    },
    estado: consulta.data === undefined ? (consulta.isError ? 'error' : 'cargando') : 'listo',
    buscando: consulta.isPlaceholderData,
    pagina: consulta.data,
    error: consulta.error,
    reintentar: () => void consulta.refetch(),
    irAPagina: (numero) => setPaginaElegida({ filtros, numero }),
  }
}
