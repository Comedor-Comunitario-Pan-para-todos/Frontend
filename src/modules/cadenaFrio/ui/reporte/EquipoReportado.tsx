import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import { IconoDeEquipo } from '../equipo/IconoDeEquipo.tsx'
import { NOMBRE_DE_TIPO } from '../equipo/textosDeEquipo.ts'

interface EquipoReportadoProps {
  readonly equipo: EquipoDeFrio
}

export function EquipoReportado({ equipo }: EquipoReportadoProps) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-surface-subtle p-3">
      <IconoDeEquipo equipo={equipo} />
      <div className="flex min-w-0 flex-col">
        <p className="text-body font-semibold text-ink">{equipo.nombre}</p>
        <p className="text-label text-ink-secondary">{NOMBRE_DE_TIPO[equipo.tipo]}</p>
      </div>
    </div>
  )
}
