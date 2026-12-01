import type { Descarte } from '@/modules/descartes/domain/Descarte.ts'
import { formatearCantidad } from '@/modules/inventario/ui/lote/textosDeLote.ts'
import { formatearFechaYHora } from '@/shared/ui/formatearFechaYHora.ts'
import { NOMBRE_DE_MOTIVO } from '../descarte/textosDeDescarte.ts'

export function FilaDescarte({ descarte }: { readonly descarte: Descarte }) {
  const { lote, cantidad, motivo, evaluadoPor, autorizadoPor, registradoPor, registradoEn } =
    descarte

  return (
    <li className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card xl:flex-row xl:items-center xl:gap-4 xl:rounded-none xl:border-0 xl:bg-transparent xl:px-6 xl:py-3 xl:shadow-none">
      <div className="min-w-0 xl:flex-1">
        <p className="text-body font-semibold text-ink">{lote.insumo}</p>
        <p className="text-label text-ink-secondary">
          <span className="font-mono">{lote.codigo}</span>
        </p>
      </div>

      <p className="text-body text-ink xl:w-32 xl:shrink-0">
        <span className="text-label text-ink-muted xl:sr-only">Cantidad: </span>
        <span className="font-mono">{formatearCantidad(cantidad, lote.unidad)}</span>
      </p>

      <div className="flex flex-col text-label xl:w-56 xl:shrink-0">
        <span className="font-medium text-ink">{NOMBRE_DE_MOTIVO[motivo]}</span>
        {evaluadoPor && <span className="text-ink-secondary">Evaluó {evaluadoPor}</span>}
      </div>

      <dl className="grid gap-1 text-label xl:w-56 xl:shrink-0">
        <div className="flex gap-1">
          <dt className="text-ink-muted">Autorizó</dt>
          <dd className="text-ink">{autorizadoPor.nombreCompleto}</dd>
        </div>
        <div className="flex gap-1">
          <dt className="text-ink-muted">Registró</dt>
          <dd className="text-ink">{registradoPor}</dd>
        </div>
      </dl>

      <p className="text-label text-ink-secondary xl:w-52 xl:shrink-0">
        <span className="font-mono">{formatearFechaYHora(registradoEn)}</span>
      </p>
    </li>
  )
}
