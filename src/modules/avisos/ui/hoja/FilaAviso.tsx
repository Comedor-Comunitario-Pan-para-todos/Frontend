import { Lock, PackageSearch } from 'lucide-react'
import { Link } from 'react-router'
import type { LoteConAviso } from '@/modules/avisos/domain/avisosPendientes.ts'
import { IndicadorVencimiento } from '@/modules/inventario/index.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'

interface FilaAvisoProps {
  readonly lote: LoteConAviso
  readonly hoy: string
  readonly marcando: boolean
  /** Por qué no se pudo marcar este lote la última vez, si falló. */
  readonly fallo: { readonly error: unknown } | null
  alMarcar(): void
  alVerEnInventario(): void
}

export function FilaAviso({
  lote,
  hoy,
  marcando,
  fallo,
  alMarcar,
  alVerEnInventario,
}: FilaAvisoProps) {
  const busqueda = new URLSearchParams({ buscar: lote.insumo })

  return (
    <li className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card">
      <div className="min-w-0">
        <p className="text-body font-semibold text-ink">{lote.insumo}</p>
        <p className="font-mono text-label text-ink-secondary">{lote.codigoLote}</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {lote.bloqueado && (
          <span className="inline-flex items-center gap-1.5 rounded-pill bg-danger-soft px-3 py-1 text-label font-medium text-danger">
            <Lock aria-hidden="true" className="size-4 shrink-0" />
            Bloqueado
          </span>
        )}
        <IndicadorVencimiento
          lote={{ estado: 'DISPONIBLE', fechaVencimiento: lote.fechaVencimiento }}
          hoy={hoy}
        />
      </div>

      {fallo && (
        <Alerta tipo="peligro" titulo="No se pudo marcar como leído">
          {mensajeDeError(fallo.error)}
        </Alerta>
      )}

      <div className="grid gap-2 sm:grid-cols-2">
        <Link
          to={{ pathname: '/inventario', search: `?${busqueda}` }}
          onClick={alVerEnInventario}
          aria-label={`Ver ${lote.insumo} en el inventario`}
          className="inline-flex min-h-touch items-center justify-center gap-2 rounded-md border border-border-input bg-surface px-4 py-2 text-body font-semibold text-ink transition duration-150 ease-press hover:bg-surface-hover active:translate-y-px active:scale-99"
        >
          <PackageSearch aria-hidden="true" className="size-5" />
          Ver en inventario
        </Link>
        <Boton
          variante="suave"
          cargando={marcando}
          onClick={alMarcar}
          aria-label={`Marcar ${lote.insumo} como leído`}
          className="px-4 text-body"
        >
          Marcar como leído
        </Boton>
      </div>
    </li>
  )
}
