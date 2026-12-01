import { Trash2 } from 'lucide-react'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import { MenuAcciones } from '@/shared/ui/MenuAcciones.tsx'
import { IndicadorVencimiento } from '../lote/IndicadorVencimiento.tsx'
import { formatearCantidad, formatearFecha } from '../lote/textosDeLote.ts'

interface FilaLoteProps {
  readonly lote: Lote
  readonly hoy: string
  readonly alDescartar: (() => void) | null
}

export function FilaLote({ lote, hoy, alDescartar }: FilaLoteProps) {
  const conAcciones = alDescartar !== null
  return (
    <li className="relative flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card xl:flex-row xl:items-center xl:gap-4 xl:rounded-none xl:border-0 xl:bg-transparent xl:px-6 xl:py-3 xl:shadow-none">
      <div className={`min-w-0 xl:flex-1 ${conAcciones ? 'pr-12 xl:pr-0' : ''}`}>
        <p className="text-body font-semibold text-ink">{lote.insumo}</p>
        <p className="text-label text-ink-secondary">
          {lote.categoria} · <span className="font-mono">{lote.codigo}</span>
        </p>
      </div>

      <div className="xl:order-last xl:w-52 xl:shrink-0">
        <IndicadorVencimiento lote={lote} hoy={hoy} />
      </div>

      <p className="text-body text-ink xl:w-40 xl:shrink-0">
        <span className="text-label text-ink-muted xl:sr-only">Cantidad: </span>
        <span className="font-mono">{formatearCantidad(lote.cantidadActual, lote.unidad)}</span>
      </p>

      <dl className="grid grid-cols-2 gap-x-4 gap-y-1 text-label xl:w-64 xl:shrink-0">
        <div>
          <dt className="text-ink-muted">Recibido</dt>
          <dd className="font-mono text-ink">{formatearFecha(lote.fechaRecepcion)}</dd>
        </div>
        <div>
          <dt className="text-ink-muted">Vence</dt>
          <dd className="font-mono text-ink">{formatearFecha(lote.fechaVencimiento)}</dd>
        </div>
      </dl>

      {conAcciones && (
        <div className="absolute top-2 right-2 xl:static xl:order-last xl:w-touch xl:shrink-0">
          {lote.cantidadActual > 0 && (
            <MenuAcciones
              etiqueta={`Acciones de ${lote.insumo}`}
              opciones={[
                { etiqueta: 'Descartar', Icono: Trash2, tono: 'peligro', alElegir: alDescartar },
              ]}
            />
          )}
        </div>
      )}
    </li>
  )
}
