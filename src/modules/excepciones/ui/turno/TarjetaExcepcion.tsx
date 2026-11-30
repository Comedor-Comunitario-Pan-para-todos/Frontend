import { Utensils } from 'lucide-react'
import type { ExcepcionEntrega } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import { formatearHora } from '@/shared/ui/formatearHora.ts'
import { textoDeEntrega } from '../excepcion/textos.ts'

export function TarjetaExcepcion({ excepcion }: { readonly excepcion: ExcepcionEntrega }) {
  return (
    <article
      aria-label="Excepción registrada hoy"
      className="flex flex-col gap-2 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <p className="inline-flex items-center gap-2 text-label font-medium text-primary">
        <Utensils aria-hidden="true" className="size-5 shrink-0" />
        Excepción registrada hoy
      </p>
      <p className="text-body-lg font-semibold text-ink">{textoDeEntrega(excepcion)}</p>
      <p className="text-body wrap-break-word text-ink-secondary">{excepcion.justificacion}</p>
      <p className="text-label text-ink-secondary">
        Autorizó {excepcion.autorizadaPor.nombreCompleto} · {formatearHora(excepcion.registradaEn)}
      </p>
    </article>
  )
}
