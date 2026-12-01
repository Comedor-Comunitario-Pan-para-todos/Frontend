import type {
  Convocatoria,
  DatosDeConvocatoria,
} from '@/modules/convocatorias/domain/Convocatoria.ts'
import { ConvocatoriaInvalida } from '@/modules/convocatorias/domain/ConvocatoriaInvalida.ts'
import {
  erroresDeConvocatoria,
  sePuedePublicar,
} from '@/modules/convocatorias/domain/reglasDeConvocatoria.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
  readonly hoy: () => string
}

export type PublicarConvocatoria = (datos: DatosDeConvocatoria) => Promise<Convocatoria>

/**
 * Publica un turno para que los voluntarios confirmen. Si le falta un dato o la fecha ya pasó
 * lanza `ConvocatoriaInvalida` sin llamar al servidor (HU-14).
 */
export function crearPublicarConvocatoria({
  repositorio,
  hoy,
}: Dependencias): PublicarConvocatoria {
  return async (datos) => {
    const fechaActual = hoy()
    if (!sePuedePublicar(datos, fechaActual)) {
      throw new ConvocatoriaInvalida(erroresDeConvocatoria(datos, fechaActual))
    }
    return repositorio.publicar(datos)
  }
}
