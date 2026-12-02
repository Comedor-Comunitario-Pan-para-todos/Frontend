import { Check, CircleAlert } from 'lucide-react'
import { useId } from 'react'
import { PUESTOS, type Puesto } from '@/modules/convocatorias/domain/Puesto.ts'
import { DATOS_DE_PUESTO } from './textosDePuesto.ts'

interface OpcionesDePuestoProps {
  readonly elegido: Puesto | null
  readonly error?: string
  alElegir(puesto: Puesto): void
}

const CLASES_OPCION =
  'flex min-h-cta cursor-pointer items-center gap-3 rounded-md border bg-surface px-4 py-2 text-ink transition duration-150 ease-press hover:bg-surface-hover active:scale-99 has-checked:border-2 has-checked:border-primary has-checked:bg-primary-soft has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus'

/** Los cuatro puestos, uno por fila, con su ícono y lo que se hace en cada uno. */
export function OpcionesDePuesto({ elegido, error, alElegir }: OpcionesDePuestoProps) {
  const nombreDelGrupo = useId()
  const idError = `${nombreDelGrupo}-error`
  const borde = error ? 'border-danger' : 'border-border-input'

  return (
    <fieldset
      aria-invalid={error ? true : undefined}
      aria-describedby={error ? idError : undefined}
      className="flex min-w-0 flex-col gap-2"
    >
      <legend className="sr-only">Puesto</legend>
      {PUESTOS.map((puesto) => {
        const { nombre, descripcion, Icono } = DATOS_DE_PUESTO[puesto]
        const marcado = puesto === elegido
        return (
          <label key={puesto} className={`${CLASES_OPCION} ${borde}`}>
            <input
              type="radio"
              name={nombreDelGrupo}
              value={puesto}
              checked={marcado}
              onChange={() => alElegir(puesto)}
              className="sr-only"
            />
            <Icono
              aria-hidden="true"
              className={`size-5 shrink-0 ${marcado ? 'text-primary' : 'text-ink-secondary'}`}
            />
            <span className="flex min-w-0 flex-1 flex-col">
              <span
                className={`text-body ${marcado ? 'font-semibold text-primary' : 'font-medium text-ink'}`}
              >
                {nombre}
              </span>
              <span className="text-label text-ink-secondary">{descripcion}</span>
            </span>
            {/* El color no va solo: el puesto elegido lleva además el visto. */}
            {marcado && <Check aria-hidden="true" className="size-5 shrink-0 text-primary" />}
          </label>
        )
      })}
      {error && (
        <p id={idError} className="flex items-start gap-1 text-label text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </fieldset>
  )
}
