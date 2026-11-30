import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import type { PaginaDeCuentas } from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import type { EstadoBuscado } from '@/modules/cuentas/domain/filtroCuentas.ts'
import { useValorRetrasado } from '@/shared/ui/useValorRetrasado.ts'

const RETRASO_BUSQUEDA_MS = 300

export interface ListaDeCuentas {
  readonly texto: string
  cambiarTexto(texto: string): void
  readonly textoBuscado: string
  readonly rol: Rol | null
  cambiarRol(rol: Rol | null): void
  readonly estadoBuscado: EstadoBuscado
  cambiarEstadoBuscado(estado: EstadoBuscado): void
  readonly conFiltros: boolean
  quitarFiltros(): void
  readonly estado: 'cargando' | 'error' | 'listo'
  readonly buscando: boolean
  readonly pagina: PaginaDeCuentas | undefined
  readonly error: unknown
  reintentar(): void
  irAPagina(pagina: number): void
}

export function useCuentas(): ListaDeCuentas {
  const { consultarCuentas } = useDependencias()
  const [texto, setTexto] = useState('')
  const [rol, setRol] = useState<Rol | null>(null)
  const [estadoBuscado, setEstadoBuscado] = useState<EstadoBuscado>('todas')
  const escrito = texto.trim()
  const retrasado = useValorRetrasado(escrito, RETRASO_BUSQUEDA_MS)
  const textoBuscado = escrito === '' ? '' : retrasado
  // La página elegida vale solo para los filtros con los que se eligió: otros filtros empiezan en 1.
  const filtros = JSON.stringify([textoBuscado, rol, estadoBuscado])
  const [paginaElegida, setPaginaElegida] = useState({ filtros, numero: 1 })
  const numeroDePagina = paginaElegida.filtros === filtros ? paginaElegida.numero : 1
  const filtro = { busqueda: textoBuscado, rol, estado: estadoBuscado, pagina: numeroDePagina }

  const consulta = useQuery({
    queryKey: ['cuentas', 'lista', filtro],
    queryFn: ({ signal }) => consultarCuentas(filtro, signal),
    placeholderData: keepPreviousData,
  })

  return {
    texto,
    cambiarTexto: setTexto,
    textoBuscado,
    rol,
    cambiarRol: setRol,
    estadoBuscado,
    cambiarEstadoBuscado: setEstadoBuscado,
    conFiltros: rol !== null || estadoBuscado !== 'todas',
    quitarFiltros: () => {
      setRol(null)
      setEstadoBuscado('todas')
    },
    estado: consulta.data === undefined ? (consulta.isError ? 'error' : 'cargando') : 'listo',
    buscando: escrito !== textoBuscado || consulta.isPlaceholderData,
    pagina: consulta.data,
    error: consulta.error,
    reintentar: () => void consulta.refetch(),
    irAPagina: (numero) => setPaginaElegida({ filtros, numero }),
  }
}
