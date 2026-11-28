import { ChevronDown } from 'lucide-react'
import { useId, type ComponentProps } from 'react'

export interface OpcionSeleccion {
  readonly valor: string
  readonly etiqueta: string
}

interface CampoSeleccionProps extends Omit<ComponentProps<'select'>, 'children'> {
  readonly etiqueta: string
  readonly opciones: readonly OpcionSeleccion[]
}

export function CampoSeleccion({
  etiqueta,
  opciones,
  id,
  className = '',
  ...resto
}: CampoSeleccionProps) {
  const idGenerado = useId()
  const idCampo = id ?? idGenerado

  return (
    <div className={`flex min-w-0 flex-col gap-1 ${className}`}>
      <label htmlFor={idCampo} className="text-label font-medium text-ink">
        {etiqueta}
      </label>
      <div className="relative">
        <select
          {...resto}
          id={idCampo}
          className="h-touch w-full cursor-pointer appearance-none rounded-md border border-border-input bg-surface pr-12 pl-4 text-body text-ink"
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
    </div>
  )
}
