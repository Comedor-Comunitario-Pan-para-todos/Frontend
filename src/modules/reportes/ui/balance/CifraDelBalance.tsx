import type { LucideIcon } from 'lucide-react'
import { formatearNumero } from './textosDelBalance.ts'

type TonoDeCifra = 'primario' | 'exito' | 'aviso'

const TONOS: Record<TonoDeCifra, string> = {
  primario: 'bg-primary-soft text-primary',
  exito: 'bg-success-soft text-success',
  aviso: 'bg-warning-soft text-warning',
}

interface CifraDelBalanceProps {
  readonly icono: LucideIcon
  readonly tono: TonoDeCifra
  readonly titulo: string
  readonly valor: number
  readonly detalle: string
}

export function CifraDelBalance({
  icono: Icono,
  tono,
  titulo,
  valor,
  detalle,
}: CifraDelBalanceProps) {
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-hairline bg-surface p-4 shadow-card">
      <span className={`flex size-10 shrink-0 rounded-md ${TONOS[tono]}`}>
        <Icono aria-hidden="true" className="m-auto size-5" />
      </span>
      <p className="font-mono text-heading font-bold text-ink">{formatearNumero(valor)}</p>
      <p className="text-body font-medium text-ink">{titulo}</p>
      <p className="text-label text-ink-secondary">{detalle}</p>
    </li>
  )
}
