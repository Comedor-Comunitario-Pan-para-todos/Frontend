import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { FormularioPuesto } from './FormularioPuesto.tsx'
import type { useAsignarPuesto } from './useAsignarPuesto.ts'

interface AsignarPuestoDialogProps {
  readonly asignacion: ReturnType<typeof useAsignarPuesto>
}

/** La Coordinadora le da su puesto a un voluntario que confirmó el turno (RF-14, HU-16). */
export function AsignarPuestoDialog({ asignacion }: AsignarPuestoDialogProps) {
  const { porAsignar } = asignacion

  return (
    <HojaInferior
      abierta={porAsignar !== null}
      titulo={porAsignar ? `Puesto de ${porAsignar.respuesta.voluntario.nombreCompleto}` : ''}
      alCerrar={asignacion.cerrar}
    >
      {porAsignar && (
        <FormularioPuesto
          porAsignar={porAsignar}
          asignando={asignacion.asignando}
          alAsignar={asignacion.asignar}
          alCancelar={asignacion.cerrar}
        />
      )}
    </HojaInferior>
  )
}
