import { Refrigerator, Snowflake } from 'lucide-react'
import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'

interface IconoDeEquipoProps {
  readonly equipo: EquipoDeFrio
}

export function IconoDeEquipo({ equipo }: IconoDeEquipoProps) {
  const Icono = equipo.tipo === 'CONGELADOR' ? Snowflake : Refrigerator
  const tono = equipo.activo
    ? 'bg-primary-soft text-primary'
    : 'bg-surface-subtle text-ink-secondary'

  return (
    <span className={`flex size-10 shrink-0 items-center justify-center rounded-md ${tono}`}>
      <Icono aria-hidden="true" className="size-5" />
    </span>
  )
}
