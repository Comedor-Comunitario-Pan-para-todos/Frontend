import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { limpiarInsumos } from '@/modules/cadenaFrio/domain/reglasDeIncidente.ts'
import { FILTRO_INICIAL } from '@/modules/inventario/domain/filtroInventario.ts'
import { useValorRetrasado } from '@/shared/ui/useValorRetrasado.ts'

const RETRASO_MS = 300
const LETRAS_MINIMAS = 2
const MAXIMO_DE_SUGERENCIAS = 5

export function useSugerenciasDeInsumos(texto: string, elegidos: readonly string[]): string[] {
  const { consultarInventario } = useDependencias()
  const busqueda = useValorRetrasado(texto.replace(/\s+/g, ' ').trim(), RETRASO_MS)
  const activa = busqueda.length >= LETRAS_MINIMAS

  const consulta = useQuery({
    queryKey: ['inventario', 'lista', { ...FILTRO_INICIAL, busqueda }],
    queryFn: ({ signal }) => consultarInventario({ ...FILTRO_INICIAL, busqueda }, signal),
    enabled: activa,
  })

  if (!activa || !consulta.data) return []
  const yaElegidos = new Set(elegidos.map((insumo) => insumo.toLocaleLowerCase('es')))
  return limpiarInsumos(consulta.data.lotes.map(({ insumo }) => insumo))
    .filter((insumo) => !yaElegidos.has(insumo.toLocaleLowerCase('es')))
    .slice(0, MAXIMO_DE_SUGERENCIAS)
}
