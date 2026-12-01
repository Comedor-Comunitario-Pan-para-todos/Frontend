import { useState } from 'react'
import {
  errorDeMotivo,
  LARGO_MAXIMO_MOTIVO,
  type ErrorDeMotivo,
} from '@/modules/convocatorias/domain/motivoDeCancelacion.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoAreaTexto } from '@/shared/ui/CampoAreaTexto.tsx'
import { IconoFranja } from '../convocatoria/IconoFranja.tsx'
import { NOMBRE_DE_FRANJA, textoDeFecha, textoDeHorario } from '../convocatoria/textos.ts'
import type { TurnoPorCancelar } from './useCancelarTurno.ts'

const MENSAJES: Record<ErrorDeMotivo, string> = {
  vacio: 'Escriba el motivo.',
  'muy-largo': 'El motivo es muy largo.',
}

interface FormularioCancelarProps {
  readonly turno: TurnoPorCancelar
  readonly cancelando: boolean
  readonly rechazado: boolean
  alCancelar(motivo: string): void
  alConservar(): void
}

export function FormularioCancelar({
  turno: { convocatoria },
  cancelando,
  rechazado,
  alCancelar,
  alConservar,
}: FormularioCancelarProps) {
  const [motivo, setMotivo] = useState('')
  const [revisado, setRevisado] = useState(false)
  const error = errorDeMotivo(motivo)

  return (
    <form
      noValidate
      onSubmit={(evento) => {
        evento.preventDefault()
        setRevisado(true)
        if (!error) alCancelar(motivo)
      }}
      className="flex flex-col gap-4"
    >
      <div className="flex items-center gap-3 rounded-md bg-surface-subtle p-3">
        <IconoFranja franja={convocatoria.franja} />
        <div className="flex min-w-0 flex-col">
          <p className="text-body font-semibold text-ink">
            {NOMBRE_DE_FRANJA[convocatoria.franja]}
          </p>
          <p className="text-label text-ink-secondary">{textoDeFecha(convocatoria.fecha)}</p>
          <p className="text-label text-ink-secondary">{textoDeHorario(convocatoria)}</p>
        </div>
      </div>
      <p className="text-body text-ink-secondary">Su cupo queda libre para otra persona.</p>
      <CampoAreaTexto
        etiqueta="¿Por qué no puede ir?"
        placeholder="Ej.: me cambiaron el turno en el trabajo"
        ayuda="Lo ve la Coordinadora. No incluya datos de salud."
        value={motivo}
        maxLength={LARGO_MAXIMO_MOTIVO}
        error={revisado && error ? MENSAJES[error] : undefined}
        onChange={(evento) => setMotivo(evento.target.value)}
      />
      {rechazado && (
        <Alerta tipo="peligro" titulo="No se canceló su turno">
          Cierre esta ventana y revise si el turno sigue en su lista. Si sigue, avísele a la
          Coordinadora.
        </Alerta>
      )}
      <div className="flex flex-col gap-3 md:flex-row-reverse">
        <Boton type="submit" cargando={cancelando} className="md:flex-1">
          Sí, cancelar mi turno
        </Boton>
        <Boton
          variante="secundario"
          disabled={cancelando}
          onClick={alConservar}
          className="md:flex-1"
        >
          Conservar mi turno
        </Boton>
      </div>
    </form>
  )
}
