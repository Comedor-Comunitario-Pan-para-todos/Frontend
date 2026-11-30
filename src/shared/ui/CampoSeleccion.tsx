import { ChevronDown, CircleAlert } from 'lucide-react'
import { useId, type ComponentProps } from 'react'

export interface OpcionSeleccion {
  readonly valor: string
  readonly etiqueta: string
}

interface CampoSeleccionProps extends Omit<ComponentProps<'select'>, 'children'> {
  readonly etiqueta: string
  readonly opciones: readonly OpcionSeleccion[]
  readonly error?: string
}

export function CampoSeleccion({
  etiqueta,
  opciones,
  error,
  id,
  className = '',
  ...resto
}: CampoSeleccionProps) {
  const idGenerado = useId()
  const idCampo = id ?? idGenerado
  const idError = `${idCampo}-error`
  const borde = error ? 'border-danger' : 'border-border-input'

  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <label htmlFor={idCampo} className="text-label font-medium text-ink">
        {etiqueta}
      </label>
      <div className="relative">
        <select
          {...resto}
          id={idCampo}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? idError : undefined}
          className={`h-touch w-full cursor-pointer appearance-none rounded-md border bg-surface pr-12 pl-4 text-body text-ink ${borde}`}
        >
          {opciones.map(({ valor, etiqueta: texto }) => (
            <option key={valor} value={valor}>
              {texto}
            </option>
          ))}
        </select>
        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 size-5 -translate-y-1/2 text-ink-secondary"
        />
      </div>
      {error && (
        <p id={idError} className="flex items-start gap-1 text-label text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </div>
  )
}
