import type { ComponentProps } from 'react'
import { formatearNumeroTurno } from '@/shared/domain/formatearNumeroTurno.ts'
import { formatearHora } from '@/shared/ui/formatearHora.ts'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { FormularioExcepcion } from './FormularioExcepcion.tsx'
import type { TurnoPorRegistrar } from './TurnoPorRegistrar.ts'

interface RegistrarExcepcionDialogProps extends ComponentProps<typeof FormularioExcepcion> {
  readonly abierta: boolean
  readonly turno: TurnoPorRegistrar
}

function PersonaYTurno({ turno }: { readonly turno: TurnoPorRegistrar }) {
  return (
    <div className="flex items-center gap-3 rounded-md bg-surface-subtle p-3">
      <span className="flex h-10 w-16 shrink-0 items-center justify-center rounded-sm bg-surface font-mono text-body font-medium text-ink">
        {formatearNumeroTurno(turno.numero)}
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="text-body font-semibold wrap-break-word text-ink">
          {turno.nombreCompleto}
        </span>
        <span className="text-label text-ink-secondary">
          Turno entregado a las {formatearHora(turno.entregadoEn)}
        </span>
      </span>
    </div>
  )
}

export function RegistrarExcepcionDialog({
  abierta,
  turno,
  ...formulario
}: RegistrarExcepcionDialogProps) {
  return (
    <HojaInferior abierta={abierta} titulo="Registrar excepción" alCerrar={formulario.alCancelar}>
      <PersonaYTurno turno={turno} />
      <FormularioExcepcion {...formulario} />
    </HojaInferior>
  )
}
