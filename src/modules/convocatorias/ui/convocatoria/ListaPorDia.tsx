import { useId, type ReactNode } from 'react'
import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import {
  agruparPorDia,
  type DiaDeConvocatorias,
} from '@/modules/convocatorias/domain/convocatoriasPorDia.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { textoDeDia } from './textos.ts'

interface ListaPorDiaProps {
  readonly convocatorias: readonly Convocatoria[]
  readonly children: (convocatoria: Convocatoria) => ReactNode
}

interface DiaProps {
  readonly dia: DiaDeConvocatorias
  readonly children: ListaPorDiaProps['children']
}

function Dia({ dia, children }: DiaProps) {
  const idTitulo = useId()

  return (
    <section aria-labelledby={idTitulo} className="flex flex-col gap-3">
      <h2 id={idTitulo} className="text-title font-semibold text-ink">
        {textoDeDia(dia.fecha, fechaDeHoy())}
      </h2>
      <ul className="grid gap-3 lg:grid-cols-2">
        {dia.convocatorias.map((convocatoria) => (
          <li key={convocatoria.id}>{children(convocatoria)}</li>
        ))}
      </ul>
    </section>
  )
}

/** Las convocatorias reunidas por día. `children` pinta cada una según quién las mira. */
export function ListaPorDia({ convocatorias, children }: ListaPorDiaProps) {
  return agruparPorDia(convocatorias).map((dia) => (
    <Dia key={dia.fecha} dia={dia}>
      {children}
    </Dia>
  ))
}
