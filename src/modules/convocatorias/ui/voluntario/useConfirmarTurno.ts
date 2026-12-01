import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { esSinCupo } from '@/modules/convocatorias/domain/SinCupo.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { useAvisoDeFallo } from '@/shared/ui/constancia/useAvisoDeFallo.ts'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'
import { enFrase, textoDeFecha, textoDeHora } from '../convocatoria/textos.ts'

/** Confirma un turno con un toque y avisa cómo quedó (HU-15). */
export function useConfirmarTurno() {
  const { confirmarTurno } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const fallo = useAvisoDeFallo()

  const confirmacion = useMutation({
    mutationFn: ({ id }: Convocatoria) => confirmarTurno(id),
    onSuccess: (_nada, { fecha, horaInicio }) => {
      const dia = textoDeFecha(fecha)
      constancia.confirmar({
        titulo: 'Turno confirmado',
        detalle: `${dia}. Llegue a las ${textoDeHora(horaInicio)}`,
        resumen: `Turno del ${enFrase(dia)}`,
      })
    },
    onError: (error, convocatoria) => {
      if (esSinCupo(error)) return
      fallo.avisar({
        titulo: 'No se confirmó su turno',
        detalle: mensajeDeError(error),
        reintentar: () => confirmacion.mutate(convocatoria),
      })
    },
    // Otros también confirman: se vuelve a pedir para ver los cupos como quedaron.
    onSettled: () => consultas.invalidateQueries({ queryKey: CLAVE_CONVOCATORIAS }),
  })

  return {
    confirmar: (convocatoria: Convocatoria) => {
      fallo.retirar()
      confirmacion.mutate(convocatoria)
    },
    /** La convocatoria que se está confirmando en este momento. */
    idConfirmando: confirmacion.isPending ? confirmacion.variables.id : null,
    /** La que se llenó justo antes de confirmarla. */
    idSinCupo: esSinCupo(confirmacion.error) ? (confirmacion.variables?.id ?? null) : null,
  }
}
