import type { LucideIcon } from 'lucide-react'
import { useId } from 'react'
import type { LoteConAviso } from '@/modules/avisos/domain/avisosPendientes.ts'
import { FilaAviso } from './FilaAviso.tsx'

interface GrupoDeAvisosProps {
  readonly titulo: string
  readonly descripcion: string
  readonly Icono: LucideIcon
  readonly tono: 'peligro' | 'aviso'
  readonly lotes: readonly LoteConAviso[]
  readonly hoy: string
  readonly marcando: LoteConAviso | null
  readonly fallo: { readonly lote: LoteConAviso; readonly error: unknown } | null
  alMarcar(lote: LoteConAviso): void
  alVerEnInventario(): void
}

const TONOS = {
  peligro: 'bg-danger-soft text-danger',
  aviso: 'bg-warning-soft text-warning',
}

export function GrupoDeAvisos({
  titulo,
  descripcion,
  Icono,
  tono,
  lotes,
  hoy,
  marcando,
  fallo,
  alMarcar,
  alVerEnInventario,
}: GrupoDeAvisosProps) {
  const idTitulo = useId()
  if (lotes.length === 0) return null

  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <span
          className={`flex size-10 shrink-0 items-center justify-center rounded-md ${TONOS[tono]}`}
        >
          <Icono aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <h3 id={idTitulo} className="text-body-lg font-semibold text-ink">
            {titulo} <span className="font-mono text-ink-secondary">({lotes.length})</span>
          </h3>
          <p className="text-label text-ink-secondary">{descripcion}</p>
        </div>
      </div>
      <ul className="flex flex-col gap-3">
        {lotes.map((lote) => (
          <FilaAviso
            key={lote.idLote}
            lote={lote}
            hoy={hoy}
            marcando={marcando?.idLote === lote.idLote}
            fallo={fallo?.lote.idLote === lote.idLote ? fallo : null}
            alMarcar={() => alMarcar(lote)}
            alVerEnInventario={alVerEnInventario}
          />
        ))}
      </ul>
    </section>
  )
}
