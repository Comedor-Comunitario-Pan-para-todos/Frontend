import { Clock } from 'lucide-react'
import type { TurnoConPuesto } from '@/modules/convocatorias/domain/puestosDelTurno.ts'
import { NOMBRE_DE_FRANJA, textoDeHorario } from '../convocatoria/textos.ts'
import { DATOS_DE_PUESTO, textoDePuesto } from '../puestos/textosDePuesto.ts'
import { useMisTurnosDeHoy } from '../puestos/usePuestosDelVoluntario.ts'

function TarjetaPuestoHoy({ turno: { convocatoria, puesto } }: { readonly turno: TurnoConPuesto }) {
  const { Icono } = puesto ? DATOS_DE_PUESTO[puesto] : { Icono: Clock }
  const horario = `${NOMBRE_DE_FRANJA[convocatoria.franja]}, ${textoDeHorario(convocatoria)}`

  return (
    <section
      aria-label={puesto ? 'Su puesto de hoy' : 'Su turno de hoy'}
      className="flex items-start gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <span
        className={`flex size-12 shrink-0 rounded-md ${puesto ? 'bg-primary-soft' : 'bg-warning-soft'}`}
      >
        <Icono
          aria-hidden="true"
          className={`m-auto size-6 ${puesto ? 'text-primary' : 'text-warning'}`}
        />
      </span>
      <div className="flex min-w-0 flex-col">
        <p className="text-label text-ink-secondary">
          {puesto ? 'Hoy le toca' : 'Hoy tiene turno'}
        </p>
        <h2 className="text-title font-semibold text-ink">
          {puesto ? textoDePuesto(puesto) : 'Todavía no tiene puesto'}
        </h2>
        <p className="text-label text-ink-secondary">
          {puesto ? horario : `La Coordinadora se lo asigna antes de empezar. ${horario}`}
        </p>
      </div>
    </section>
  )
}

/**
 * El día de su turno, el voluntario ve al abrir la aplicación qué le toca (RF-14, HU-16). Si no
 * tiene turno hoy o no carga, no aparece.
 */
export function PuestoDeHoyCard() {
  const { data } = useMisTurnosDeHoy()
  if (!data || data.length === 0) return null

  return (
    <>
      {data.map((turno) => (
        <TarjetaPuestoHoy key={turno.convocatoria.id} turno={turno} />
      ))}
    </>
  )
}
