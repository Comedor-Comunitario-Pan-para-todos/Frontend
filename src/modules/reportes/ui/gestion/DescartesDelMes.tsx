import { Scale } from 'lucide-react'
import { formatearCantidad } from '@/modules/inventario/ui/lote/textosDeLote.ts'
import type { DescartePorUnidad } from '@/modules/reportes/domain/ReporteGestion.ts'

export function DescartesDelMes({
  descartes,
}: {
  readonly descartes: readonly DescartePorUnidad[]
}) {
  return (
    <section
      aria-labelledby="titulo-descartes-del-mes"
      className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-warning-soft text-warning">
          <Scale aria-hidden="true" className="size-5" />
        </span>
        <h2 id="titulo-descartes-del-mes" className="text-title font-semibold text-ink">
          Lo descartado en el mes
        </h2>
      </div>

      {descartes.length === 0 ? (
        <p className="text-body text-ink-secondary">No se descartaron alimentos este mes.</p>
      ) : (
        <ul className="flex flex-wrap gap-2">
          {descartes.map(({ unidad, cantidad }) => (
            <li
              key={unidad}
              className="rounded-pill bg-surface-subtle px-3 py-1 font-mono text-body text-ink"
            >
              {formatearCantidad(cantidad, unidad)}
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
