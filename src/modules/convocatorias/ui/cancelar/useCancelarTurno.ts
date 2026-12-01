import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { useAvisoDeFallo } from '@/shared/ui/constancia/useAvisoDeFallo.ts'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'
import { MOMENTO_DE_FRANJA, textoDeFecha } from '../convocatoria/textos.ts'

export interface TurnoPorCancelar {
  readonly convocatoria: Convocatoria
  readonly idDisponibilidad: string
}

interface Cancelacion {
  readonly turno: TurnoPorCancelar
  readonly motivo: string
}

/** El servidor no aceptó la cancelación: reintentar lo mismo no lo arregla. */
function esRechazo(error: unknown): boolean {
  return esErrorApi(error) && (error.tipo === 'validacion' || error.tipo === 'no-encontrado')
}

/** La ventana para cancelar un turno, el guardado y lo que se avisa después. */
export function useCancelarTurno() {
  const { cancelarTurno } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const fallo = useAvisoDeFallo()
  const [turno, setTurno] = useState<TurnoPorCancelar | null>(null)

  const cancelacion = useMutation({
    mutationFn: ({ turno: { idDisponibilidad }, motivo }: Cancelacion) =>
      cancelarTurno(idDisponibilidad, motivo),
    onSuccess: (_nada, { turno: { convocatoria } }) => {
      setTurno(null)
      const dia = textoDeFecha(convocatoria.fecha)
      constancia.confirmar({
        titulo: 'Turno cancelado',
        detalle: `${dia} ${MOMENTO_DE_FRANJA[convocatoria.franja]}. Su cupo quedó libre.`,
        resumen: 'Turno cancelado',
      })
    },
    onError: (error, variables) => {
      if (esRechazo(error)) return
      // La Constancia no se ve detrás de la ventana.
      setTurno(null)
      fallo.avisar({
        titulo: 'No se canceló su turno',
        detalle: `Sigue confirmado. ${mensajeDeError(error)}`,
        reintentar: () => cancelacion.mutate(variables),
      })
    },
    onSettled: () => consultas.invalidateQueries({ queryKey: CLAVE_CONVOCATORIAS }),
  })

  return {
    turno,
    cancelando: cancelacion.isPending,
    rechazado: esRechazo(cancelacion.error),
    abrir: (elegido: TurnoPorCancelar) => {
      fallo.retirar()
      cancelacion.reset()
      setTurno(elegido)
    },
    cerrar: () => {
      if (!cancelacion.isPending) setTurno(null)
    },
    cancelar: (motivo: string) => {
      if (turno) cancelacion.mutate({ turno, motivo })
    },
  }
}
