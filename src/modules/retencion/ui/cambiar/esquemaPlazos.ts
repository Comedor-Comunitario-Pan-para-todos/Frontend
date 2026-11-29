import { z } from 'zod'
import {
  errorDePlazo,
  plazoDesdeDias,
  plazoEnDias,
  UNIDADES_DE_PLAZO,
  type ErrorDePlazo,
} from '@/modules/retencion/domain/plazo.ts'
import type { PlazosRetencion } from '@/modules/retencion/domain/PlazosRetencion.ts'

const MENSAJES: Record<ErrorDePlazo, string> = {
  vacio: 'Escriba cuánto tiempo se guardan.',
  'no-es-entero-positivo': 'Escriba un número entero mayor que cero.',
  'excede-el-maximo': 'El plazo no puede pasar de 100 años.',
}

const campoPlazo = z
  .object({ cantidad: z.string(), unidad: z.enum(UNIDADES_DE_PLAZO) })
  .superRefine(({ cantidad, unidad }, contexto) => {
    const error = errorDePlazo(cantidad, unidad)
    if (error) {
      contexto.addIssue({ code: 'custom', path: ['cantidad'], message: MENSAJES[error] })
    }
  })

export const esquemaPlazos = z.object({ basicos: campoPlazo, sensibles: campoPlazo })

export type CamposPlazos = z.infer<typeof esquemaPlazos>
export type NombreDePlazo = keyof CamposPlazos
type CampoPlazo = CamposPlazos[NombreDePlazo]

function aCampo(dias: number): CampoPlazo {
  const { cantidad, unidad } = plazoDesdeDias(dias)
  return { cantidad: String(cantidad), unidad }
}

/** Los plazos vigentes para empezar a editarlos, o el formulario vacío si aún no hay. */
export function aCampos(plazos: PlazosRetencion | null): CamposPlazos {
  if (plazos === null) {
    return {
      basicos: { cantidad: '', unidad: 'ANIOS' },
      sensibles: { cantidad: '', unidad: 'ANIOS' },
    }
  }
  return { basicos: aCampo(plazos.diasBasicos), sensibles: aCampo(plazos.diasSensibles) }
}

function aDias({ cantidad, unidad }: CampoPlazo): number {
  return plazoEnDias({ cantidad: Number(cantidad), unidad })
}

/** Los plazos en días, o `null` si algún campo todavía tiene errores. */
export function aPlazos(campos: CamposPlazos): PlazosRetencion | null {
  if (!esquemaPlazos.safeParse(campos).success) return null
  return { diasBasicos: aDias(campos.basicos), diasSensibles: aDias(campos.sensibles) }
}
