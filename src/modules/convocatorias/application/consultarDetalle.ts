import type { Convocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { canceladas, confirmadas } from '@/modules/convocatorias/domain/respuestasDelTurno.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
}

export interface DetalleDeConvocatoria {
  readonly convocatoria: Convocatoria
  readonly confirmadas: readonly Disponibilidad[]
  readonly canceladas: readonly Disponibilidad[]
}

export type ConsultarDetalle = (idConvocatoria: string) => Promise<DetalleDeConvocatoria>

/** Trae una convocatoria con quiénes confirmaron y quiénes cancelaron (HU-14). */
export function crearConsultarDetalle({ repositorio }: Dependencias): ConsultarDetalle {
  return async (idConvocatoria) => {
    const [convocatoria, respuestas] = await Promise.all([
      repositorio.consultar(idConvocatoria),
      repositorio.consultarRespuestas(idConvocatoria),
    ])
    return {
      convocatoria,
      confirmadas: confirmadas(respuestas),
      canceladas: canceladas(respuestas),
    }
  }
}
