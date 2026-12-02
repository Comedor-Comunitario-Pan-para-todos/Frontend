import { Ban, CalendarCheck, CircleCheck } from 'lucide-react'
import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { cuposLibres, type SituacionDelVoluntario } from '@/modules/convocatorias/domain/cupos.ts'
import type { Puesto } from '@/modules/convocatorias/domain/Puesto.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { useRecuperarFoco } from '@/shared/ui/useRecuperarFoco.ts'
import { IconoFranja } from '../convocatoria/IconoFranja.tsx'
import {
  enFrase,
  MOMENTO_DE_FRANJA,
  NOMBRE_DE_FRANJA,
  textoDeCupos,
  textoDeCuposLibres,
  textoDeFecha,
  textoDeHorario,
} from '../convocatoria/textos.ts'
import { ChipPuesto } from '../puestos/ChipPuesto.tsx'

interface TarjetaDelVoluntarioProps {
  readonly convocatoria: Convocatoria
  readonly situacion: SituacionDelVoluntario
  readonly confirmando: boolean
  /** Se está confirmando otro turno: se espera a que termine. */
  readonly enEspera: boolean
  /** Se llenó justo antes de confirmarla. */
  readonly seLleno: boolean
  /** El puesto del voluntario en este turno (RF-14). Sin esto no se muestra: no cargó. */
  readonly puesto?: Puesto | null
  alConfirmar(): void
  alCancelar(): void
}

const INSIGNIAS = {
  CONFIRMADA: { texto: 'Confirmado', Icono: CircleCheck, clases: 'bg-success-soft text-success' },
  SIN_CUPO: { texto: 'Sin cupo', Icono: Ban, clases: 'bg-surface-subtle text-ink-secondary' },
} as const

function Insignia({ situacion }: { readonly situacion: keyof typeof INSIGNIAS }) {
  const { texto, Icono, clases } = INSIGNIAS[situacion]

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-pill px-3 py-1 text-label font-medium ${clases}`}
    >
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {texto}
    </span>
  )
}

/** Un turno al que el voluntario puede confirmar, cancelar o que ya se llenó. */
export function TarjetaDelVoluntario({
  convocatoria,
  situacion,
  confirmando,
  enEspera,
  seLleno,
  puesto,
  alConfirmar,
  alCancelar,
}: TarjetaDelVoluntarioProps) {
  const tarjeta = useRecuperarFoco<HTMLElement>(situacion)
  const { fecha, franja, cupos, cuposConfirmados } = convocatoria
  const turno = `${enFrase(textoDeFecha(fecha))} ${MOMENTO_DE_FRANJA[franja]}`

  return (
    <article
      ref={tarjeta}
      tabIndex={-1}
      aria-label={`${NOMBRE_DE_FRANJA[franja]}, ${enFrase(textoDeFecha(fecha))}`}
      className={`flex flex-col gap-4 rounded-lg border bg-surface p-4 shadow-card ${situacion === 'CONFIRMADA' ? 'border-success' : 'border-hairline'}`}
    >
      <div className="flex gap-3">
        <IconoFranja franja={franja} />
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 className="text-body font-semibold text-ink">{NOMBRE_DE_FRANJA[franja]}</h3>
          <p className="font-mono text-label font-medium text-ink-secondary">
            {textoDeHorario(convocatoria)}
          </p>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <p className="text-label text-ink-secondary">
              {situacion === 'CON_CUPO'
                ? textoDeCuposLibres(cuposLibres(convocatoria), cupos)
                : `${cuposConfirmados} de ${textoDeCupos(cupos)} confirmados`}
            </p>
            {situacion !== 'CON_CUPO' && <Insignia situacion={situacion} />}
          </div>
          {situacion === 'CONFIRMADA' && puesto !== undefined && (
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <p className="text-label text-ink-secondary">Su puesto:</p>
              <ChipPuesto puesto={puesto} />
            </div>
          )}
        </div>
      </div>

      {seLleno && situacion === 'SIN_CUPO' && (
        <Alerta tipo="aviso" titulo="Ya no hay cupo">
          Otra persona tomó el último cupo. Puede confirmar otro turno.
        </Alerta>
      )}
      {situacion === 'CON_CUPO' && (
        <Boton
          variante="suave"
          cargando={confirmando}
          disabled={enEspera}
          aria-label={`Confirmar mi turno del ${turno}`}
          onClick={alConfirmar}
        >
          {!confirmando && <CalendarCheck aria-hidden="true" className="size-5" />}
          Confirmar mi turno
        </Boton>
      )}
      {situacion === 'CONFIRMADA' && (
        <Boton
          variante="secundario"
          aria-label={`Cancelar mi turno del ${turno}`}
          onClick={alCancelar}
        >
          Cancelar mi turno
        </Boton>
      )}
    </article>
  )
}
