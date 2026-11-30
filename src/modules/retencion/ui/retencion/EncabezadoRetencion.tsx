import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

interface EncabezadoRetencionProps {
  readonly titulo: string
  readonly descripcion: string
  readonly volver: { readonly ruta: string; readonly texto: string }
}

export function EncabezadoRetencion({ titulo, descripcion, volver }: EncabezadoRetencionProps) {
  return (
    <>
      <Link
        to={volver.ruta}
        className="-ml-2 inline-flex min-h-touch items-center gap-2 self-start rounded-md px-2 text-body font-medium text-ink transition duration-150 ease-press hover:bg-surface-hover"
      >
        <ArrowLeft aria-hidden="true" className="size-5 text-primary" />
        {volver.texto}
      </Link>

      <header className="flex flex-col gap-1">
        <h1 className="text-heading font-semibold text-ink">{titulo}</h1>
        <p className="text-body text-ink-secondary">{descripcion}</p>
      </header>
    </>
  )
}
