import { CalendarCheck, ChevronRight } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { situacionDelVoluntario } from '@/modules/convocatorias/domain/cupos.ts'
import { respuestaA, turnosConfirmados } from '@/modules/convocatorias/domain/respuestasDelTurno.ts'
import { textoDeTurno } from '../convocatoria/textos.ts'
import { useConvocatoriasDelVoluntario } from '../voluntario/useConvocatoriasDelVoluntario.ts'

function textoDeTurnosConCupo(cantidad: number): string {
  if (cantidad === 0) return 'No hay más turnos con cupo por ahora.'
  return cantidad === 1 ? 'Hay 1 turno con cupo.' : `Hay ${cantidad} turnos con cupo.`
}

/**
 * Acceso a las convocatorias desde el Inicio del voluntario. Si no cargan o no hay ninguna, no
 * estorba: simplemente no aparece.
 */
export function ConvocatoriasCard() {
  const { data } = useConvocatoriasDelVoluntario()
  const idTitulo = useId()
  if (!data || data.convocatorias.length === 0) return null

  const { convocatorias, misRespuestas } = data
  const conCupo = convocatorias.filter(
    (c) => situacionDelVoluntario(c, respuestaA(misRespuestas, c.id)) === 'CON_CUPO',
  )
  const [proximo] = turnosConfirmados(convocatorias, misRespuestas)

  return (
    <section
      aria-labelledby={idTitulo}
      className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <div className="flex items-center gap-3">
        <span className="flex size-11 shrink-0 rounded-sm bg-primary-soft">
          <CalendarCheck aria-hidden="true" className="m-auto size-6 text-primary" />
        </span>
        <div className="flex min-w-0 flex-col">
          <h2 id={idTitulo} className="text-body font-semibold text-ink">
            Convocatorias
          </h2>
          <p className="text-body text-ink-secondary">{textoDeTurnosConCupo(conCupo.length)}</p>
          {proximo && (
            <p className="text-label text-ink-secondary">
              Su próximo turno: {textoDeTurno(proximo)}
            </p>
          )}
        </div>
      </div>
      <Link
        to="/convocatorias"
        className="inline-flex min-h-touch items-center justify-center gap-2 rounded-md bg-primary-soft px-4 text-body font-semibold text-primary transition duration-150 ease-press hover:bg-surface-hover active:translate-y-px"
      >
        Ver convocatorias
        <ChevronRight aria-hidden="true" className="size-5" />
      </Link>
    </section>
  )
}
