import { EllipsisVertical, LoaderCircle, type LucideIcon } from 'lucide-react'
import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

type TonoOpcion = 'normal' | 'peligro' | 'exito'

export interface OpcionMenu {
  readonly etiqueta: string
  readonly Icono: LucideIcon
  readonly tono?: TonoOpcion
  readonly alElegir: () => void
}

interface MenuAccionesProps {
  readonly etiqueta: string
  readonly opciones: readonly OpcionMenu[]
  readonly cargando?: boolean
}

const COLOR_DE_TONO: Record<TonoOpcion, string> = {
  normal: 'text-ink',
  peligro: 'text-danger',
  exito: 'text-success',
}

export function MenuAcciones({ etiqueta, opciones, cargando = false }: MenuAccionesProps) {
  const [abierto, setAbierto] = useState(false)
  const contenedor = useRef<HTMLDivElement>(null)
  const boton = useRef<HTMLButtonElement>(null)
  const menu = useRef<HTMLDivElement>(null)
  const idMenu = useId()

  useEffect(() => {
    if (!abierto) return
    menu.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus()
    const cerrarSiEsAfuera = (evento: PointerEvent) => {
      if (!contenedor.current?.contains(evento.target as Node)) setAbierto(false)
    }
    document.addEventListener('pointerdown', cerrarSiEsAfuera)
    return () => document.removeEventListener('pointerdown', cerrarSiEsAfuera)
  }, [abierto])

  function cerrar() {
    setAbierto(false)
    boton.current?.focus()
  }

  function moverFoco(evento: KeyboardEvent<HTMLDivElement>) {
    const items = [...(menu.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? [])]
    const actual = items.indexOf(document.activeElement as HTMLElement)
    const destino: Record<string, number> = {
      ArrowDown: (actual + 1) % items.length,
      ArrowUp: (actual - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    }
    if (evento.key === 'Escape') {
      evento.preventDefault()
      cerrar()
    } else if (evento.key === 'Tab') {
      setAbierto(false)
    } else if (evento.key in destino) {
      evento.preventDefault()
      items[destino[evento.key]]?.focus()
    }
  }

  return (
    <div ref={contenedor} className="relative">
      <button
        ref={boton}
        type="button"
        aria-label={etiqueta}
        aria-haspopup="menu"
        aria-expanded={abierto}
        aria-controls={abierto ? idMenu : undefined}
        aria-busy={cargando || undefined}
        disabled={cargando}
        onClick={() => setAbierto((valor) => !valor)}
        className="flex size-touch items-center justify-center rounded-md text-ink-secondary transition duration-150 ease-press enabled:cursor-pointer enabled:hover:bg-surface-hover aria-busy:cursor-wait"
      >
        {cargando ? (
          <LoaderCircle aria-hidden="true" className="size-5 animate-spin" />
        ) : (
          <EllipsisVertical aria-hidden="true" className="size-5" />
        )}
      </button>
      {abierto && (
        <div
          ref={menu}
          id={idMenu}
          role="menu"
          aria-label={etiqueta}
          onKeyDown={moverFoco}
          className="absolute top-full right-0 z-10 mt-1 flex min-w-56 flex-col rounded-md border border-hairline bg-surface py-1 shadow-raised"
        >
          {opciones.map(({ etiqueta: texto, Icono, tono = 'normal', alElegir }) => (
            <button
              key={texto}
              type="button"
              role="menuitem"
              tabIndex={-1}
              onClick={() => {
                cerrar()
                alElegir()
              }}
              className={`flex min-h-touch cursor-pointer items-center gap-3 px-4 text-left text-body font-medium hover:bg-surface-hover ${COLOR_DE_TONO[tono]}`}
            >
              <Icono aria-hidden="true" className="size-5 shrink-0" />
              {texto}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
