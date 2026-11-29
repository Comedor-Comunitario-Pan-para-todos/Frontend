import { useId } from 'react'
import type { PoliticaRetencion } from '@/modules/retencion/domain/Retencion.ts'
import {
  DATOS_BASICOS,
  DATOS_SENSIBLES,
  nombreDeOperador,
  textoDePlazo,
} from '@/modules/retencion/ui/retencion/textos.ts'
import { formatearFechaYHora } from '@/shared/ui/formatearFechaYHora.ts'

interface DatoPlazoProps {
  readonly titulo: string
  readonly detalle: string
  readonly dias: number
}

function DatoPlazo({ titulo, detalle, dias }: DatoPlazoProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-3">
      <dt className="flex min-w-0 flex-col">
        <span className="text-body font-semibold text-ink">{titulo}</span>
        <span className="text-label text-ink-secondary">{detalle}</span>
      </dt>
      <dd className="shrink-0 font-mono text-body font-medium text-ink">{textoDePlazo(dias)}</dd>
    </div>
  )
}

export function PlazosVigentes({ politica }: { readonly politica: PoliticaRetencion }) {
  const idTitulo = useId()

  return (
    <section
      aria-labelledby={idTitulo}
      className="rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <h2 id={idTitulo} className="text-title font-semibold text-ink">
        Plazos vigentes
      </h2>
      <dl className="divide-y divide-hairline border-b border-hairline">
        <DatoPlazo {...DATOS_BASICOS} dias={politica.diasBasicos} />
        <DatoPlazo {...DATOS_SENSIBLES} dias={politica.diasSensibles} />
      </dl>
      <p className="pt-3 text-label text-ink-muted">
        Último cambio: {formatearFechaYHora(politica.actualizadaEn)} ·{' '}
        {nombreDeOperador(politica.actualizadaPor)}
      </p>
    </section>
  )
}
