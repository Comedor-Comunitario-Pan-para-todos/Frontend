import type { LucideIcon } from 'lucide-react'

type TonoDeCifra = 'exito' | 'aviso' | 'neutro'

const TONOS: Record<TonoDeCifra, { fondo: string; icono: string }> = {
  exito: { fondo: 'bg-success-soft', icono: 'text-success' },
  aviso: { fondo: 'bg-warning-soft', icono: 'text-warning' },
  neutro: { fondo: 'bg-surface border border-hairline', icono: 'text-ink-muted' },
}

const NUMERO = new Intl.NumberFormat('es-CO')

interface CifraDeGestionProps {
  readonly icono: LucideIcon
  readonly tono: TonoDeCifra
  readonly titulo: string
  readonly valor: number
  readonly detalle: string
}

export function CifraDeGestion({
  icono: Icono,
  tono,
  titulo,
  valor,
  detalle,
}: CifraDeGestionProps) {
  const { fondo, icono } = TONOS[tono]

  return (
    <li className={`flex flex-col gap-2 rounded-lg p-4 ${fondo}`}>
      <p className="flex items-center gap-2 text-label font-medium text-ink-secondary">
        <Icono aria-hidden="true" className={`size-5 shrink-0 ${icono}`} />
        {titulo}
      </p>
      <p className="font-mono text-display font-bold text-ink">{NUMERO.format(valor)}</p>
      <p className="text-label text-ink-secondary">{detalle}</p>
    </li>
  )
}
