import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { estaLlena } from '@/modules/convocatorias/domain/cupos.ts'
import { IconoFranja } from '../convocatoria/IconoFranja.tsx'
import { InsigniaDeCupos } from '../convocatoria/InsigniaDeCupos.tsx'
import { NOMBRE_DE_FRANJA, textoDeCupos, textoDeHorario } from '../convocatoria/textos.ts'

const CLASES_BARRA =
  'h-2 w-full appearance-none overflow-hidden rounded-pill bg-surface-hover [&::-webkit-progress-bar]:bg-surface-hover [&::-webkit-progress-value]:rounded-pill'

const COLOR_INCOMPLETA = '[&::-moz-progress-bar]:bg-primary [&::-webkit-progress-value]:bg-primary'
const COLOR_COMPLETA = '[&::-moz-progress-bar]:bg-success [&::-webkit-progress-value]:bg-success'

/** Un turno publicado con sus cupos. Al tocarla se ve quién confirmó. */
export function TarjetaConvocatoria({ convocatoria }: { readonly convocatoria: Convocatoria }) {
  const { id, franja, cupos, cuposConfirmados } = convocatoria

  return (
    <Link
      to={`/convocatorias/${id}`}
      className="flex items-center gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card transition duration-150 ease-press hover:bg-surface-hover active:scale-99"
    >
      <IconoFranja franja={franja} />
      <span className="flex min-w-0 flex-1 flex-col gap-2">
        <span className="flex flex-col">
          <span className="text-body font-semibold text-ink">{NOMBRE_DE_FRANJA[franja]}</span>
          <span className="font-mono text-label font-medium text-ink-secondary">
            {textoDeHorario(convocatoria)}
          </span>
        </span>
        <span className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-label font-medium text-ink">
            <span className="font-mono">{cuposConfirmados}</span> de {textoDeCupos(cupos)}
          </span>
          <InsigniaDeCupos convocatoria={convocatoria} />
        </span>
        <progress
          aria-hidden="true"
          max={cupos}
          value={cuposConfirmados}
          className={`${CLASES_BARRA} ${estaLlena(convocatoria) ? COLOR_COMPLETA : COLOR_INCOMPLETA}`}
        />
      </span>
      <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-ink-muted" />
    </Link>
  )
}
