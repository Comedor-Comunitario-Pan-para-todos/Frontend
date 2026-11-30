import type { ExcepcionEntrega } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import { formatearNumeroTurno } from '@/shared/domain/formatearNumeroTurno.ts'
import { formatearHora } from '@/shared/ui/formatearHora.ts'
import { textoDeEntrega } from '../excepcion/textos.ts'

export function FilaExcepcion({ excepcion }: { readonly excepcion: ExcepcionEntrega }) {
  const { turno, justificacion, autorizadaPor, registradaEn } = excepcion

  return (
    <li className="flex items-start gap-3 border-b border-hairline px-4 py-3 last:border-b-0">
      <span className="flex h-10 w-16 shrink-0 items-center justify-center rounded-sm bg-surface-subtle font-mono text-body font-medium text-ink">
        {formatearNumeroTurno(turno.numero)}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-0.5 wrap-break-word">
        <span className="text-body font-semibold text-ink">{turno.nombreCompleto}</span>
        <span className="text-label font-medium text-primary">{textoDeEntrega(excepcion)}</span>
        <span className="text-label text-ink-secondary">{justificacion}</span>
        <span className="text-label text-ink-secondary">
          Autorizó {autorizadaPor.nombreCompleto}
        </span>
        <span className="font-mono text-label text-ink-secondary">
          {formatearHora(registradaEn)}
        </span>
      </span>
    </li>
  )
}
