import { errorDeMotivo, limpiarMotivo } from '@/modules/convocatorias/domain/motivoDeCancelacion.ts'
import { MotivoInvalido } from '@/modules/convocatorias/domain/MotivoInvalido.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
}

export type CancelarTurno = (idDisponibilidad: string, motivo: string) => Promise<void>

/**
 * El voluntario libera su cupo y dice por qué. Sin motivo lanza `MotivoInvalido` y el turno
 * sigue confirmado.
 */
export function crearCancelarTurno({ repositorio }: Dependencias): CancelarTurno {
  return async (idDisponibilidad, motivo) => {
    const error = errorDeMotivo(motivo)
    if (error) throw new MotivoInvalido(error)
    return repositorio.cancelar(idDisponibilidad, limpiarMotivo(motivo))
  }
}
