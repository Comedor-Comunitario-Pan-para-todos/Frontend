import { turnosDeHoy, type TurnoConPuesto } from '@/modules/convocatorias/domain/puestosDelTurno.ts'
import { turnosConfirmados } from '@/modules/convocatorias/domain/respuestasDelTurno.ts'
import type { ConvocatoriasRepository } from './ports/ConvocatoriasRepository.ts'

interface Dependencias {
  readonly repositorio: ConvocatoriasRepository
  readonly hoy: () => string
}

export type ConsultarMisTurnosDeHoy = () => Promise<TurnoConPuesto[]>

/**
 * Los turnos que el voluntario confirmó para hoy, con el puesto que le tocó (HU-16: lo ve al
 * abrir la aplicación ese día). Sin turnos hoy, la lista queda vacía.
 */
export function crearConsultarMisTurnosDeHoy({
  repositorio,
  hoy,
}: Dependencias): ConsultarMisTurnosDeHoy {
  return async () => {
    const fecha = hoy()
    const [convocatorias, misRespuestas, misPuestos] = await Promise.all([
      repositorio.consultarDesde(fecha),
      repositorio.consultarMisRespuestas(),
      repositorio.consultarMisPuestos(),
    ])
    return turnosDeHoy(turnosConfirmados(convocatorias, misRespuestas), misPuestos, fecha)
  }
}
