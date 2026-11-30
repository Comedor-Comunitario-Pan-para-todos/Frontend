import { Search, X } from 'lucide-react'
import { useRef } from 'react'
import { CampoTexto } from './CampoTexto.tsx'

interface BuscadorProps {
  readonly etiqueta: string
  readonly placeholder: string
  readonly valor: string
  readonly alCambiar: (valor: string) => void
}

export function Buscador({ etiqueta, placeholder, valor, alCambiar }: BuscadorProps) {
  const campo = useRef<HTMLInputElement>(null)

  function borrar() {
    alCambiar('')
    campo.current?.focus()
  }

  return (
    <div role="search">
      <CampoTexto
        ref={campo}
        etiqueta={etiqueta}
        placeholder={placeholder}
        role="searchbox"
        enterKeyHint="search"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        icono={Search}
        value={valor}
        onChange={(evento) => alCambiar(evento.target.value)}
        accion={
          valor !== '' && (
            <button
              type="button"
              aria-label="Borrar la búsqueda"
              onClick={borrar}
              className="absolute inset-y-0 right-0 flex w-touch items-center justify-center rounded-md text-ink-secondary transition duration-150 ease-press hover:text-ink"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          )
        }
      />
    </div>
  )
}
