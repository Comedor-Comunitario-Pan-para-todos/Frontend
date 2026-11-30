import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Boton } from '@/shared/ui/Boton.tsx'

interface PaginacionProps {
  /** Nombre de la navegación para lectores de pantalla, como «Páginas de cuentas». */
  readonly etiqueta: string
  readonly pagina: number
  readonly totalPaginas: number
  readonly alCambiar: (pagina: number) => void
}

export function Paginacion({ etiqueta, pagina, totalPaginas, alCambiar }: PaginacionProps) {
  if (totalPaginas <= 1) return null

  return (
    <nav
      aria-label={etiqueta}
      className="flex flex-wrap items-center gap-2 md:flex-nowrap md:justify-end"
    >
      <p className="w-full text-center text-label font-medium text-ink-secondary md:order-2 md:w-auto">
        Página <span className="font-mono">{pagina}</span> de{' '}
        <span className="font-mono">{totalPaginas}</span>
      </p>
      <Boton
        variante="secundario"
        disabled={pagina <= 1}
        onClick={() => alCambiar(pagina - 1)}
        className="flex-1 md:order-1 md:flex-none"
      >
        <ChevronLeft aria-hidden="true" className="size-5" />
        Anterior
      </Boton>
      <Boton
        variante="secundario"
        disabled={pagina >= totalPaginas}
        onClick={() => alCambiar(pagina + 1)}
        className="flex-1 md:order-3 md:flex-none"
      >
        Siguiente
        <ChevronRight aria-hidden="true" className="size-5" />
      </Boton>
    </nav>
  )
}
