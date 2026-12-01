import { ChevronRight, CircleOff } from 'lucide-react'
import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import { IconoDeEquipo } from '../equipo/IconoDeEquipo.tsx'
import { NOMBRE_DE_TIPO } from '../equipo/textosDeEquipo.ts'

interface TarjetaEquipoProps {
  readonly equipo: EquipoDeFrio
  alElegir(): void
}

export function TarjetaEquipo({ equipo, alElegir }: TarjetaEquipoProps) {
  const datos = (
    <>
      <IconoDeEquipo equipo={equipo} />
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-body font-semibold text-ink">{equipo.nombre}</span>
        {equipo.activo ? (
          <span className="text-label text-ink-secondary">{NOMBRE_DE_TIPO[equipo.tipo]}</span>
        ) : (
          <span className="flex items-center gap-1 text-label font-medium text-ink-secondary">
            <CircleOff aria-hidden="true" className="size-4 shrink-0" />
            {NOMBRE_DE_TIPO[equipo.tipo]} fuera de servicio
          </span>
        )}
      </span>
    </>
  )

  if (!equipo.activo) {
    return (
      <li className="flex min-h-touch items-center gap-3 rounded-lg border border-hairline bg-surface p-4">
        {datos}
      </li>
    )
  }

  return (
    <li>
      <button
        type="button"
        onClick={alElegir}
        className="flex min-h-touch w-full cursor-pointer items-center gap-3 rounded-lg border border-hairline bg-surface p-4 text-left shadow-card transition duration-150 ease-press hover:bg-surface-hover active:translate-y-px active:scale-99"
      >
        <span className="sr-only">{'Reportar falla en '}</span>
        {datos}
        <ChevronRight aria-hidden="true" className="size-6 shrink-0 text-primary" />
      </button>
    </li>
  )
}
