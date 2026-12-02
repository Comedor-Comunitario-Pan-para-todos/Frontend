import { ESTADOS_DE_LOTE, type EstadoDeLote } from '@/modules/inventario/domain/estadoDeLote.ts'
import { DIAS_DE_ALERTA } from '@/modules/inventario/domain/vencimiento.ts'
import { CampoSeleccion } from '@/shared/ui/CampoSeleccion.tsx'
import { SelectorOpciones } from '@/shared/ui/SelectorOpciones.tsx'
import type { ListaDeLotes } from './useInventario.ts'

const TODOS_LOS_ESTADOS = ''

// «Vencidos» siempre saldría vacío: el servidor ya pasa los lotes vencidos a `BLOQUEADO`.
const ESTADOS_FILTRABLES = ESTADOS_DE_LOTE.filter((estado) => estado !== 'VENCIDO')

const NOMBRE_DE_ESTADO: Record<EstadoDeLote, string> = {
  DISPONIBLE: 'Disponibles',
  AGOTADO: 'Agotados',
  VENCIDO: 'Vencidos',
  BLOQUEADO: 'Bloqueados',
  DESCARTADO: 'Descartados',
}

const OPCIONES_ESTADO = [
  { valor: TODOS_LOS_ESTADOS, etiqueta: 'Todos' },
  ...ESTADOS_FILTRABLES.map((estado) => ({ valor: estado, etiqueta: NOMBRE_DE_ESTADO[estado] })),
]

const TODOS = 'todos'
const POR_VENCER = 'por-vencer'

const OPCIONES_VENCIMIENTO = [
  { valor: TODOS, etiqueta: 'Todos' },
  { valor: POR_VENCER, etiqueta: `Vencen en ${DIAS_DE_ALERTA} días` },
]

function aEstado(valor: string): EstadoDeLote | null {
  return ESTADOS_FILTRABLES.find((estado) => estado === valor) ?? null
}

export function FiltrosInventario({ lista }: { readonly lista: ListaDeLotes }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 md:flex md:items-end">
      <CampoSeleccion
        etiqueta="Estado"
        opciones={OPCIONES_ESTADO}
        value={lista.estadoBuscado ?? TODOS_LOS_ESTADOS}
        onChange={(evento) => lista.cambiarEstadoBuscado(aEstado(evento.target.value))}
        className="md:w-44"
      />
      <SelectorOpciones
        etiqueta="Vencimiento"
        name="vencimiento"
        opciones={OPCIONES_VENCIMIENTO}
        envolver
        value={lista.soloProximosAVencer ? POR_VENCER : TODOS}
        onChange={(evento) => lista.cambiarSoloProximosAVencer(evento.target.value === POR_VENCER)}
      />
    </div>
  )
}
