import { Sun, Sunrise, Sunset, type LucideIcon } from 'lucide-react'
import type { Franja } from '@/modules/convocatorias/domain/Convocatoria.ts'

const ICONOS: Record<Franja, LucideIcon> = {
  MANANA_PREPARACION: Sunrise,
  MEDIODIA_SERVICIO: Sun,
  TARDE_CIERRE_LAVADO: Sunset,
}

export function IconoFranja({ franja }: { readonly franja: Franja }) {
  const Icono = ICONOS[franja]

  return (
    <span className="flex size-10 shrink-0 rounded-md bg-primary-soft">
      <Icono aria-hidden="true" className="m-auto size-5 text-primary" />
    </span>
  )
}
