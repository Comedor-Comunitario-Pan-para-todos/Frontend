import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { FormularioCancelar } from './FormularioCancelar.tsx'
import type { useCancelarTurno } from './useCancelarTurno.ts'

interface CancelarTurnoDialogProps {
  readonly cancelacion: ReturnType<typeof useCancelarTurno>
}

/** El voluntario libera su cupo y dice por qué: el motivo es obligatorio. */
export function CancelarTurnoDialog({ cancelacion }: CancelarTurnoDialogProps) {
  const { turno } = cancelacion

  return (
    <HojaInferior abierta={turno !== null} titulo="Cancelar mi turno" alCerrar={cancelacion.cerrar}>
      {turno && (
        <FormularioCancelar
          turno={turno}
          cancelando={cancelacion.cancelando}
          rechazado={cancelacion.rechazado}
          alCancelar={cancelacion.cancelar}
          alConservar={cancelacion.cerrar}
        />
      )}
    </HojaInferior>
  )
}
