import { RotateCw, Utensils } from 'lucide-react'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import type { useExcepcionesDeHoy } from '../excepcion/useExcepcionesDeHoy.ts'
import { FilaExcepcion } from './FilaExcepcion.tsx'

const FILAS_DE_ESPERA = [1, 2, 3]
const CLASES_CAJA = 'overflow-hidden rounded-lg border border-hairline bg-surface'

interface ListaExcepcionesHoyProps {
  readonly consulta: ReturnType<typeof useExcepcionesDeHoy>
}

/** Las excepciones registradas hoy, con la última de primero (RF-07). */
export function ListaExcepcionesHoy({ consulta }: ListaExcepcionesHoyProps) {
  const { data: excepciones, isPending, isFetching } = consulta

  if (isPending) {
    return (
      <>
        <p role="status" className="sr-only">
          Cargando las excepciones de hoy…
        </p>
        <ul aria-hidden="true" className={CLASES_CAJA}>
          {FILAS_DE_ESPERA.map((fila) => (
            <li
              key={fila}
              className="flex animate-pulse items-center gap-3 border-b border-hairline px-4 py-3 last:border-b-0"
            >
              <span className="h-10 w-16 rounded-sm bg-surface-subtle" />
              <span className="h-5 flex-1 rounded-sm bg-surface-subtle" />
            </li>
          ))}
        </ul>
      </>
    )
  }

  if (!excepciones) {
    return (
      <div className="flex flex-col gap-3">
        <Alerta tipo="peligro" titulo="No pudimos cargar las excepciones de hoy">
          Revise su conexión a internet e inténtelo de nuevo.
        </Alerta>
        <Boton variante="secundario" cargando={isFetching} onClick={() => void consulta.refetch()}>
          {!isFetching && <RotateCw aria-hidden="true" className="size-5" />}
          Reintentar
        </Boton>
      </div>
    )
  }

  if (excepciones.length === 0) {
    return (
      <div className={`${CLASES_CAJA} flex flex-col items-center gap-2 px-4 py-6 text-center`}>
        <Utensils aria-hidden="true" className="size-8 text-ink-muted" />
        <p className="text-body font-semibold text-ink">Todavía no hay excepciones hoy.</p>
        <p className="text-body text-ink-secondary">Se registran desde el turno de cada persona.</p>
      </div>
    )
  }

  return (
    <ul aria-label="Excepciones de hoy" className={CLASES_CAJA}>
      {excepciones.map((excepcion) => (
        <FilaExcepcion key={excepcion.id} excepcion={excepcion} />
      ))}
    </ul>
  )
}
