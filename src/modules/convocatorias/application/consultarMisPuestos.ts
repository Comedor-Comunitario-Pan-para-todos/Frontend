import type { Asignacion } from '@/modules/convocatorias/domain/Asignacion.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
}

export type ConsultarMisPuestos = () => Promise<Asignacion[]>

/** Trae los puestos del voluntario para mostrarlos en «Mis turnos» (RF-14). */
export function crearConsultarMisPuestos({ repositorio }: Dependencias): ConsultarMisPuestos {
  return () => repositorio.consultarMisPuestos()
}
