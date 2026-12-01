import { ChartColumn } from 'lucide-react'
import { useState } from 'react'
import type { AsistenciaDiaria } from '@/modules/reportes/domain/ReporteGestion.ts'
import { BarrasDeAsistencia } from './BarrasDeAsistencia.tsx'
import { TablaDeAsistencia } from './TablaDeAsistencia.tsx'
import { nombreDelDia, resumenDelDia } from './textosDelDia.ts'

function diaConMasRaciones(dias: readonly AsistenciaDiaria[]): AsistenciaDiaria | undefined {
  return dias.reduce<AsistenciaDiaria | undefined>(
    (mayor, dia) => (!mayor || dia.turnosAtendidos > mayor.turnosAtendidos ? dia : mayor),
    undefined,
  )
}

export function GraficoAsistencia({ dias }: { readonly dias: readonly AsistenciaDiaria[] }) {
  const [senalada, setSenalada] = useState<string | null>(null)
  const mayor = diaConMasRaciones(dias)
  const dia = dias.find(({ fecha }) => fecha === senalada) ?? mayor

  return (
    <section
      aria-labelledby="titulo-asistencia-diaria"
      className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
          <ChartColumn aria-hidden="true" className="size-5" />
        </span>
        <h2 id="titulo-asistencia-diaria" className="text-title font-semibold text-ink">
          Raciones entregadas por día
        </h2>
      </div>

      {dia ? (
        <>
          <div className="flex min-h-12 flex-col justify-end">
            {senalada === null && <p className="text-label text-ink-muted">Día con más raciones</p>}
            <p className="text-body text-ink-secondary first-letter:uppercase">
              <span className="font-medium text-ink">{nombreDelDia(dia.fecha)}</span>:{' '}
              {resumenDelDia(dia)}
            </p>
          </div>
          <BarrasDeAsistencia dias={dias} senalada={dia.fecha} alSenalar={setSenalada} />
          <TablaDeAsistencia dias={dias} />
        </>
      ) : (
        <p className="text-body text-ink-secondary">Este mes no hubo días de atención.</p>
      )}
    </section>
  )
}
