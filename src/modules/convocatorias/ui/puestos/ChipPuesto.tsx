import { Clock } from 'lucide-react'
import type { Puesto } from '@/modules/convocatorias/domain/Puesto.ts'
import { DATOS_DE_PUESTO } from './textosDePuesto.ts'

/** El puesto en una etiqueta; sin puesto, la etiqueta de aviso lo resalta (SRS HU-16). */
export function ChipPuesto({ puesto }: { readonly puesto: Puesto | null }) {
  const { nombre, Icono } = puesto
    ? DATOS_DE_PUESTO[puesto]
    : { nombre: 'Sin puesto', Icono: Clock }
  const tono = puesto ? 'bg-primary-soft text-primary' : 'bg-warning-soft text-warning'

  return (
    <span
      className={`inline-flex w-fit shrink-0 items-center gap-1.5 rounded-pill px-3 py-1 text-label font-medium ${tono}`}
    >
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {nombre}
    </span>
  )
}
