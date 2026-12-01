import { CircleCheck, Users } from 'lucide-react'
import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { cuposLibres, estaLlena } from '@/modules/convocatorias/domain/cupos.ts'
import { textoDeFaltantes } from './textos.ts'

/** Para la Coordinadora: si el turno ya está completo o cuántas personas le faltan. */
export function InsigniaDeCupos({ convocatoria }: { readonly convocatoria: Convocatoria }) {
  const completa = estaLlena(convocatoria)
  const Icono = completa ? CircleCheck : Users

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3 py-1 text-label font-medium ${completa ? 'bg-success-soft text-success' : 'bg-warning-soft text-warning'}`}
    >
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {completa ? 'Completa' : textoDeFaltantes(cuposLibres(convocatoria))}
    </span>
  )
}
