import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { PaginaDeCuentas } from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import { FILTRO_INICIAL } from '@/modules/cuentas/domain/filtroCuentas.ts'
import { useValorRetrasado } from '@/shared/ui/useValorRetrasado.ts'

const RETRASO_BUSQUEDA_MS = 300

export interface ListaDeCuentas {
  readonly texto: string
  cambiarTexto(texto: string): void
  readonly textoBuscado: string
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
  const escrito = texto.trim()
  const retrasado = useValorRetrasado(escrito, RETRASO_BUSQUEDA_MS)
  const textoBuscado = escrito === '' ? '' : retrasado
  // La página elegida vale solo para la búsqueda con la que se eligió: otra búsqueda empieza en 1.
  const [paginaElegida, setPaginaElegida] = useState({ textoBuscado, numero: 1 })
  const numeroDePagina = paginaElegida.textoBuscado === textoBuscado ? paginaElegida.numero : 1
  const filtro = { ...FILTRO_INICIAL, busqueda: textoBuscado, pagina: numeroDePagina }

  const consulta = useQuery({
    queryKey: ['cuentas', 'lista', filtro],
    queryFn: ({ signal }) => consultarCuentas(filtro, signal),
    placeholderData: keepPreviousData,
  })

  return {
    texto,
    cambiarTexto: setTexto,
    textoBuscado,
    estado: consulta.data === undefined ? (consulta.isError ? 'error' : 'cargando') : 'listo',
    buscando: escrito !== textoBuscado || consulta.isPlaceholderData,
    pagina: consulta.data,
    error: consulta.error,
    reintentar: () => void consulta.refetch(),
    irAPagina: (numero) => setPaginaElegida({ textoBuscado, numero }),
  }
}
