import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import type { Puesto } from '@/modules/convocatorias/domain/Puesto.ts'
import { esPuestoYaAsignado } from '@/modules/convocatorias/domain/PuestoYaAsignado.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { useAvisoDeFallo } from '@/shared/ui/constancia/useAvisoDeFallo.ts'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'
import { enFrase, textoDeFecha } from '../convocatoria/textos.ts'
import { DATOS_DE_PUESTO } from './textosDePuesto.ts'

/** El voluntario que va a recibir puesto y el turno en el que lo recibe. */
export interface PorAsignar {
  readonly respuesta: Disponibilidad
  readonly convocatoria: Convocatoria
}

interface Asignacion {
  readonly porAsignar: PorAsignar
  readonly puesto: Puesto
}

/** La ventana para dar un puesto, el guardado y lo que se avisa después (RF-14). */
export function useAsignarPuesto() {
  const { asignarPuesto } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const fallo = useAvisoDeFallo()
  const [porAsignar, setPorAsignar] = useState<PorAsignar | null>(null)
  /** A quién le habían dado puesto desde otro teléfono justo antes. */
  const [yaTenia, setYaTenia] = useState<Disponibilidad | null>(null)

  const asignacion = useMutation({
    mutationFn: ({ porAsignar: { respuesta }, puesto }: Asignacion) =>
      asignarPuesto(respuesta.id, puesto),
    onSuccess: (_nada, { porAsignar: { respuesta, convocatoria }, puesto }) => {
      setPorAsignar(null)
      const { nombreCompleto } = respuesta.voluntario
      constancia.confirmar({
        titulo: 'Puesto asignado',
        detalle: `${nombreCompleto}: ${DATOS_DE_PUESTO[puesto].nombre.toLowerCase()}, el ${enFrase(textoDeFecha(convocatoria.fecha))}.`,
        resumen: `${nombreCompleto}: ${DATOS_DE_PUESTO[puesto].nombre.toLowerCase()}`,
      })
    },
    onError: (error, variables) => {
      // La Constancia no se ve detrás de la ventana.
      setPorAsignar(null)
      if (esPuestoYaAsignado(error)) {
        setYaTenia(variables.porAsignar.respuesta)
        return
      }
      fallo.avisar({
        titulo: 'No se asignó el puesto',
        detalle: mensajeDeError(error),
        reintentar: () => asignacion.mutate(variables),
      })
    },
    // Al guardar o al chocar con otro teléfono, la lista se vuelve a pedir como quedó.
    onSettled: () => consultas.invalidateQueries({ queryKey: CLAVE_CONVOCATORIAS }),
  })

  return {
    porAsignar,
    asignando: asignacion.isPending,
    yaTenia,
    abrir: (elegido: PorAsignar) => {
      fallo.retirar()
      setYaTenia(null)
      asignacion.reset()
      setPorAsignar(elegido)
    },
    cerrar: () => {
      if (!asignacion.isPending) setPorAsignar(null)
    },
    asignar: (puesto: Puesto) => {
      if (porAsignar) asignacion.mutate({ porAsignar, puesto })
    },
  }
}
