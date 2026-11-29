import { useId, useState } from 'react'
import {
  esFiltroDeHistorial,
  filtrarHistorial,
  type FiltroDeHistorial,
} from '@/modules/retencion/domain/historial.ts'
import type { EventoRetencion } from '@/modules/retencion/domain/Retencion.ts'
import { Boton } from '@/shared/ui/Boton.tsx'
import { SelectorOpciones, type OpcionSelector } from '@/shared/ui/SelectorOpciones.tsx'
import { FilaHistorial } from './FilaHistorial.tsx'

const EVENTOS_AL_ABRIR = 5
const EVENTOS_POR_TANDA = 10

const OPCIONES: readonly (OpcionSelector & { readonly valor: FiltroDeHistorial })[] = [
  { valor: 'TODO', etiqueta: 'Todo' },
  { valor: 'CAMBIOS', etiqueta: 'Cambios' },
  { valor: 'REVISIONES', etiqueta: 'Revisiones' },
]

const SIN_EVENTOS: Record<FiltroDeHistorial, string> = {
  TODO: 'Todavía no hay nada en el historial.',
  CAMBIOS: 'Todavía no hay cambios de plazos.',
  REVISIONES: 'Todavía no hay revisiones.',
}

export function HistorialRetencion({
  historial,
}: {
  readonly historial: readonly EventoRetencion[]
}) {
  const idTitulo = useId()
  const nombreFiltro = useId()
  const [filtro, setFiltro] = useState<FiltroDeHistorial>('TODO')
  const [visibles, setVisibles] = useState(EVENTOS_AL_ABRIR)
  const eventos = filtrarHistorial(historial, filtro)

  function cambiarFiltro(valor: string) {
    if (!esFiltroDeHistorial(valor)) return
    setFiltro(valor)
    setVisibles(EVENTOS_AL_ABRIR)
  }

  return (
    <section
      aria-labelledby={idTitulo}
      className="flex flex-col gap-4 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <h2 id={idTitulo} className="text-title font-semibold text-ink">
        Historial
      </h2>
      <SelectorOpciones
        etiqueta="Mostrar"
        name={nombreFiltro}
        opciones={OPCIONES}
        value={filtro}
        onChange={(evento) => cambiarFiltro(evento.target.value)}
      />
      {eventos.length === 0 ? (
        <p className="text-body text-ink-secondary">{SIN_EVENTOS[filtro]}</p>
      ) : (
        <ul aria-labelledby={idTitulo} className="divide-y divide-hairline">
          {eventos.slice(0, visibles).map((evento) => (
            <FilaHistorial key={evento.id} evento={evento} />
          ))}
        </ul>
      )}
      {eventos.length > visibles && (
        <Boton
          variante="secundario"
          onClick={() => setVisibles((cantidad) => cantidad + EVENTOS_POR_TANDA)}
        >
          Ver más
        </Boton>
      )}
    </section>
  )
}
