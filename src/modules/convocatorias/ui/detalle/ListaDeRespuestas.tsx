import { Users } from 'lucide-react'
import { useId } from 'react'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { FilaRespuesta, type PuestoDeLaFila } from './FilaRespuesta.tsx'

interface ListaDeRespuestasProps {
  readonly titulo: string
  readonly respuestas: readonly Disponibilidad[]
  /** El puesto de cada fila, cuando la lista es de quienes confirmaron y los puestos cargaron. */
  readonly puestoDe?: (respuesta: Disponibilidad) => PuestoDeLaFila
}

export function ListaDeRespuestas({ titulo, respuestas, puestoDe }: ListaDeRespuestasProps) {
  const idTitulo = useId()

  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-3">
      <h2 id={idTitulo} className="text-title font-semibold text-ink">
        {titulo} ({respuestas.length})
      </h2>
      {respuestas.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-hairline bg-surface px-4 py-6 text-center">
          <Users aria-hidden="true" className="size-8 text-ink-muted" />
          <p className="text-body font-semibold text-ink">Todavía no ha confirmado nadie.</p>
          <p className="text-body text-ink-secondary">
            Aquí aparecen los voluntarios apenas confirmen.
          </p>
        </div>
      ) : (
        <ul className="overflow-hidden rounded-lg border border-hairline bg-surface">
          {respuestas.map((respuesta) => (
            <FilaRespuesta
              key={respuesta.id}
              respuesta={respuesta}
              puesto={puestoDe?.(respuesta)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}
