import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router'

export function VolverAConvocatorias() {
  return (
    <Link
      to="/convocatorias"
      className="-ml-2 inline-flex min-h-touch items-center gap-2 self-start rounded-md px-2 text-body font-medium text-ink transition duration-150 ease-press hover:bg-surface-hover"
    >
      <ArrowLeft aria-hidden="true" className="size-5 text-primary" />
      Volver a Convocatorias
    </Link>
  )
}
