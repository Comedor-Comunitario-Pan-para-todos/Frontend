import { z } from 'zod'
import {
  CANTIDAD_MINIMA,
  erroresDeExcepcion,
} from '@/modules/excepciones/domain/reglasDeExcepcion.ts'

const MENSAJES_DE_JUSTIFICACION = {
  vacia: 'Escriba la justificación.',
  'muy-larga': 'La justificación es muy larga.',
} as const

/** Las reglas son del dominio (HU-19); aquí solo se les pone el mensaje que ve la persona. */
export const esquemaExcepcion = z
  .object({
    tipo: z.string(),
    cantidad: z.number(),
    justificacion: z.string(),
    idAutorizador: z.string(),
  })
  .superRefine((campos, contexto) => {
    const errores = erroresDeExcepcion(campos)

    function avisar(campo: keyof typeof campos, message: string) {
      contexto.addIssue({ code: 'custom', path: [campo], message })
    }

    if (errores.tipo) avisar('tipo', 'Elija qué se entrega.')
    if (errores.cantidad) avisar('cantidad', 'La cantidad debe ser al menos 1.')
    if (errores.justificacion) {
      avisar('justificacion', MENSAJES_DE_JUSTIFICACION[errores.justificacion])
    }
    if (errores.autorizador) avisar('idAutorizador', 'Elija quién autorizó la entrega.')
  })

export type CamposExcepcion = z.infer<typeof esquemaExcepcion>

/** El formulario al abrirlo. `idAutorizador` es el de la Coordinadora que está registrando. */
export function camposVacios(idAutorizador: string): CamposExcepcion {
  return { tipo: '', cantidad: CANTIDAD_MINIMA, justificacion: '', idAutorizador }
}
