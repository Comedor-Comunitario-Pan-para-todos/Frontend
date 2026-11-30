import { Search, X } from 'lucide-react'
import { useRef } from 'react'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'

interface BuscadorCuentasProps {
  readonly valor: string
  readonly alCambiar: (valor: string) => void
}

export function BuscadorCuentas({ valor, alCambiar }: BuscadorCuentasProps) {
  const campo = useRef<HTMLInputElement>(null)

  function borrar() {
    alCambiar('')
    campo.current?.focus()
  }

  return (
    <div role="search">
      <CampoTexto
        ref={campo}
        etiqueta="Buscar cuenta"
        placeholder="Nombre o correo"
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
