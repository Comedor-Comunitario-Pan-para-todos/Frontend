import type { DatosDeDescarte } from '@/modules/descartes/domain/DatosDeDescarte.ts'
import type { Descarte } from '@/modules/descartes/domain/Descarte.ts'
import { DescarteInvalido } from '@/modules/descartes/domain/DescarteInvalido.ts'
import {
  erroresDeDescarte,
  estaCompleto,
  limpiarEvaluadoPor,
} from '@/modules/descartes/domain/reglasDeDescarte.ts'
import type { DescartesRepository } from './ports/DescartesRepository.ts'

interface Dependencias {
  readonly repositorio: DescartesRepository
}

export type RegistrarDescarte = (datos: DatosDeDescarte, existencia: number) => Promise<Descarte>

export function crearRegistrarDescarte({ repositorio }: Dependencias): RegistrarDescarte {
  return async (datos, existencia) => {
    if (!estaCompleto(datos, existencia)) {
      throw new DescarteInvalido(erroresDeDescarte(datos, existencia))
    }
    return repositorio.registrar({ ...datos, evaluadoPor: limpiarEvaluadoPor(datos.evaluadoPor) })
  }
}
