import { z } from 'zod'
import {
  CUPOS_MINIMOS,
  erroresDeConvocatoria,
  type BorradorDeConvocatoria,
  type ErroresDeConvocatoria,
} from '@/modules/convocatorias/domain/reglasDeConvocatoria.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'

type Mensajes = {
  readonly [C in keyof ErroresDeConvocatoria]-?: Record<
    NonNullable<ErroresDeConvocatoria[C]>,
    string
  >
}

const MENSAJES: Mensajes = {
  fecha: {
    vacia: 'Elija la fecha del turno.',
    invalida: 'Esa fecha no existe.',
    pasada: 'Elija hoy o una fecha posterior.',
  },
  franja: { 'sin-elegir': 'Elija la franja del turno.' },
  horaInicio: { vacia: 'Elija la hora de inicio.', invalida: 'Esa hora no existe.' },
  horaFin: {
    vacia: 'Elija la hora de fin.',
    invalida: 'Esa hora no existe.',
    'no-posterior-al-inicio': 'Debe ser después del inicio.',
  },
  cupos: { 'no-es-entero-positivo': 'Debe haber al menos 1 cupo.' },
}

/** Las reglas son del dominio (HU-14); aquí solo se les pone el mensaje que ve la persona. */
export const esquemaConvocatoria = z
  .object({
    fecha: z.string(),
    franja: z.string(),
    horaInicio: z.string(),
    horaFin: z.string(),
    cupos: z.number(),
  })
  .superRefine((campos, contexto) => {
    const errores = erroresDeConvocatoria(campos, fechaDeHoy())

    function avisar(campo: keyof typeof campos, message: string) {
      contexto.addIssue({ code: 'custom', path: [campo], message })
    }

    if (errores.fecha) avisar('fecha', MENSAJES.fecha[errores.fecha])
    if (errores.franja) avisar('franja', MENSAJES.franja[errores.franja])
    if (errores.horaInicio) avisar('horaInicio', MENSAJES.horaInicio[errores.horaInicio])
    if (errores.horaFin) avisar('horaFin', MENSAJES.horaFin[errores.horaFin])
    if (errores.cupos) avisar('cupos', MENSAJES.cupos[errores.cupos])
  })

export const CAMPOS_VACIOS: BorradorDeConvocatoria = {
  fecha: '',
  franja: '',
  horaInicio: '',
  horaFin: '',
  cupos: CUPOS_MINIMOS,
}
