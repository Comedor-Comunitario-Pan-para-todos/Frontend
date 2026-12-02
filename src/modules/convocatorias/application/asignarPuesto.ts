import type { Puesto } from '@/modules/convocatorias/domain/Puesto.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
}

export type AsignarPuesto = (idDisponibilidad: string, puesto: Puesto) => Promise<void>

/**
 * La Coordinadora le da su puesto a un voluntario que confirmó (RF-14, HU-16). No se cambia
 * después; si ya tenía uno lanza `PuestoYaAsignado`.
 */
export function crearAsignarPuesto({ repositorio }: Dependencias): AsignarPuesto {
  return (idDisponibilidad, puesto) => repositorio.asignarPuesto(idDisponibilidad, puesto)
}
