import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import { formatearCantidad } from '@/modules/inventario/ui/lote/textosDeLote.ts'

export function LoteADescartar({ lote }: { readonly lote: Lote }) {
  return (
    <div className="flex flex-col gap-1 rounded-md bg-surface-subtle p-3">
      <p className="text-body font-semibold wrap-break-word text-ink">{lote.insumo}</p>
      <p className="text-label text-ink-secondary">
        <span className="font-mono">{lote.codigo}</span> · Quedan{' '}
        <span className="font-mono">{formatearCantidad(lote.cantidadActual, lote.unidad)}</span>
      </p>
    </div>
  )
}
