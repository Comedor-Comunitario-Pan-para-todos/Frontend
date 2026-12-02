import { describe, expect, it, vi } from 'vitest'
import { crearAsignarPuesto } from '@/modules/convocatorias/application/asignarPuesto.ts'
import { crearConsultarMisPuestos } from '@/modules/convocatorias/application/consultarMisPuestos.ts'
import { crearConsultarMisTurnosDeHoy } from '@/modules/convocatorias/application/consultarMisTurnosDeHoy.ts'
import { crearConsultarPuestosDelTurno } from '@/modules/convocatorias/application/consultarPuestosDelTurno.ts'
import type { Asignacion } from '@/modules/convocatorias/domain/Asignacion.ts'
import { PuestoYaAsignado } from '@/modules/convocatorias/domain/PuestoYaAsignado.ts'
import {
  CONVOCATORIA_HOY,
  CONVOCATORIA_SABADO,
  DISPONIBILIDAD_CARLOS,
  DISPONIBILIDAD_MARTA,
  HOY,
} from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

const PUESTO_DE_MARTA: Asignacion = {
  id: 'asi-marta',
  idDisponibilidad: DISPONIBILIDAD_MARTA.id,
  idConvocatoria: CONVOCATORIA_SABADO.id,
  puesto: 'LAVADO_MENAJE',
}

describe('consultarPuestosDelTurno', () => {
  it('trae los puestos de ese turno', async () => {
    const repositorio = repositorioDePrueba({
      consultarPuestos: vi.fn().mockResolvedValue([PUESTO_DE_MARTA]),
    })

    await expect(
      crearConsultarPuestosDelTurno({ repositorio })(CONVOCATORIA_SABADO.id),
    ).resolves.toEqual([PUESTO_DE_MARTA])
    expect(repositorio.consultarPuestos).toHaveBeenCalledWith(CONVOCATORIA_SABADO.id)
  })
})

describe('asignarPuesto', () => {
  it('le da el puesto a esa respuesta', async () => {
    const repositorio = repositorioDePrueba()

    await crearAsignarPuesto({ repositorio })(DISPONIBILIDAD_MARTA.id, 'LAVADO_MENAJE')

    expect(repositorio.asignarPuesto).toHaveBeenCalledWith(DISPONIBILIDAD_MARTA.id, 'LAVADO_MENAJE')
  })

  it('deja pasar el aviso de que ya tenía puesto', async () => {
    const yaTenia = new PuestoYaAsignado()
    const repositorio = repositorioDePrueba({ asignarPuesto: vi.fn().mockRejectedValue(yaTenia) })

    await expect(
      crearAsignarPuesto({ repositorio })(DISPONIBILIDAD_MARTA.id, 'CONTROL_REJA'),
    ).rejects.toBe(yaTenia)
  })
})

describe('consultarMisPuestos', () => {
  it('trae los puestos del voluntario', async () => {
    const repositorio = repositorioDePrueba({
      consultarMisPuestos: vi.fn().mockResolvedValue([PUESTO_DE_MARTA]),
    })

    await expect(crearConsultarMisPuestos({ repositorio })()).resolves.toEqual([PUESTO_DE_MARTA])
  })
})

describe('consultarMisTurnosDeHoy', () => {
  const miRespuestaDeHoy = { ...DISPONIBILIDAD_CARLOS, idConvocatoria: CONVOCATORIA_HOY.id }
  const miPuestoDeHoy: Asignacion = {
    id: 'asi-carlos',
    idDisponibilidad: miRespuestaDeHoy.id,
    idConvocatoria: CONVOCATORIA_HOY.id,
    puesto: 'SERVIR_SALON',
  }

  it('da los turnos confirmados de hoy con su puesto', async () => {
    const repositorio = repositorioDePrueba({
      consultarDesde: vi.fn().mockResolvedValue([CONVOCATORIA_HOY, CONVOCATORIA_SABADO]),
      consultarMisRespuestas: vi.fn().mockResolvedValue([miRespuestaDeHoy, DISPONIBILIDAD_MARTA]),
      consultarMisPuestos: vi.fn().mockResolvedValue([miPuestoDeHoy, PUESTO_DE_MARTA]),
    })

    await expect(crearConsultarMisTurnosDeHoy({ repositorio, hoy: () => HOY })()).resolves.toEqual([
      { convocatoria: CONVOCATORIA_HOY, puesto: 'SERVIR_SALON' },
    ])
    expect(repositorio.consultarDesde).toHaveBeenCalledWith(HOY)
  })

  it('no cuenta un turno de hoy que el voluntario canceló', async () => {
    const cancelada = { ...miRespuestaDeHoy, estado: 'CANCELADO' as const }
    const repositorio = repositorioDePrueba({
      consultarDesde: vi.fn().mockResolvedValue([CONVOCATORIA_HOY]),
      consultarMisRespuestas: vi.fn().mockResolvedValue([cancelada]),
      consultarMisPuestos: vi.fn().mockResolvedValue([miPuestoDeHoy]),
    })

    await expect(crearConsultarMisTurnosDeHoy({ repositorio, hoy: () => HOY })()).resolves.toEqual(
      [],
    )
  })
})
