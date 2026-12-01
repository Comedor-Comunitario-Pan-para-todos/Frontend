import type { LucideIcon } from 'lucide-react'

type TonoDeCifra = 'exito' | 'aviso' | 'neutro'

const ICONOS: Record<TonoDeCifra, string> = {
  exito: 'text-success',
  aviso: 'text-warning',
  neutro: 'text-ink-muted',
}

const NUMERO = new Intl.NumberFormat('es-CO')

interface CifraDeGestionProps {
  readonly icono: LucideIcon
  readonly tono: TonoDeCifra
  readonly titulo: string
  readonly valor: number
  readonly detalle?: string
  readonly destacada?: boolean
}

export function CifraDeGestion({
  icono: Icono,
  tono,
  titulo,
  valor,
  detalle,
  destacada = false,
}: CifraDeGestionProps) {
  return (
    <li
      className={`flex flex-col gap-1 rounded-lg p-4 ${destacada ? 'bg-success-soft' : 'border border-hairline bg-surface'}`}
    >
      <p className="flex items-center gap-2 text-label font-medium text-ink-secondary">
        <Icono aria-hidden="true" className={`size-5 shrink-0 ${ICONOS[tono]}`} />
        {titulo}
      </p>
      <p className={`font-mono font-bold text-ink ${destacada ? 'text-display' : 'text-heading'}`}>
        {NUMERO.format(valor)}
      </p>
      {detalle && <p className="text-label text-ink-secondary">{detalle}</p>}
    </li>
  )
}
