import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import type { CadenaFrioRepository } from './ports/CadenaFrioRepository.ts'

interface Dependencias {
  readonly repositorio: CadenaFrioRepository
}

export type ConsultarEquipos = (signal?: AbortSignal) => Promise<EquipoDeFrio[]>

export function crearConsultarEquipos({ repositorio }: Dependencias): ConsultarEquipos {
  return async (signal) => {
    const equipos = await repositorio.listarEquipos(signal)
    return equipos.toSorted(
      (a, b) => Number(b.activo) - Number(a.activo) || a.nombre.localeCompare(b.nombre, 'es'),
    )
  }
}
