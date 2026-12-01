import { Minus, Plus, type LucideIcon } from 'lucide-react'
import { useId } from 'react'

interface CampoCantidadProps {
  readonly etiqueta: string
  readonly minimo: number
  readonly valor: number
  readonly alCambiar: (valor: number) => void
}

interface BotonPasoProps {
  readonly nombre: string
  readonly Icono: LucideIcon
  readonly deshabilitado?: boolean
  readonly alPresionar: () => void
}

function BotonPaso({ nombre, Icono, deshabilitado = false, alPresionar }: BotonPasoProps) {
  return (
    <button
      type="button"
      aria-label={nombre}
      disabled={deshabilitado}
      onClick={alPresionar}
      className="flex h-touch w-16 shrink-0 cursor-pointer items-center justify-center rounded-md border border-border-input bg-surface text-ink transition duration-150 ease-press enabled:hover:bg-surface-hover enabled:active:scale-99 disabled:cursor-not-allowed disabled:opacity-60"
    >
      <Icono aria-hidden="true" className="size-5" />
    </button>
  )
}

/** Un número entero que se cambia con los botones: así nunca queda vacío ni por debajo del mínimo. */
export function CampoCantidad({ etiqueta, minimo, valor, alCambiar }: CampoCantidadProps) {
  const idEtiqueta = useId()

  return (
    <div role="group" aria-labelledby={idEtiqueta} className="flex flex-col gap-1">
      <span id={idEtiqueta} className="text-label font-medium text-ink">
        {etiqueta}
      </span>
      <div className="flex gap-2">
        <BotonPaso
          nombre="Quitar uno"
          Icono={Minus}
          deshabilitado={valor <= minimo}
          alPresionar={() => alCambiar(valor - 1)}
        />
        <output className="flex h-touch flex-1 items-center justify-center rounded-md border border-hairline bg-surface-subtle font-mono text-body font-medium text-ink">
          {valor}
        </output>
        <BotonPaso nombre="Agregar uno" Icono={Plus} alPresionar={() => alCambiar(valor + 1)} />
      </div>
    </div>
  )
}
