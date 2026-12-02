import { describe, expect, it } from 'vitest'
import type { Asignacion } from '@/modules/convocatorias/domain/Asignacion.ts'
import { esPuesto, PUESTOS } from '@/modules/convocatorias/domain/Puesto.ts'
import {
  admitePuestos,
  miPuestoEn,
  puestoDe,
  sinPuesto,
  turnosDeHoy,
} from '@/modules/convocatorias/domain/puestosDelTurno.ts'
import {
  esPuestoYaAsignado,
  PuestoYaAsignado,
} from '@/modules/convocatorias/domain/PuestoYaAsignado.ts'
import {
  CONVOCATORIA_HOY,
  CONVOCATORIA_SABADO,
  DISPONIBILIDAD_CARLOS,
  DISPONIBILIDAD_ELENA,
  DISPONIBILIDAD_MARTA,
  HOY,
} from '../datosDePrueba.ts'

const PUESTO_DE_MARTA: Asignacion = {
  id: 'asi-marta',
  idDisponibilidad: DISPONIBILIDAD_MARTA.id,
  idConvocatoria: CONVOCATORIA_SABADO.id,
  puesto: 'LAVADO_MENAJE',
}

const PUESTO_DE_ELENA: Asignacion = {
  id: 'asi-elena',
  idDisponibilidad: DISPONIBILIDAD_ELENA.id,
  idConvocatoria: CONVOCATORIA_SABADO.id,
  puesto: 'CONTROL_REJA',
}

describe('esPuesto', () => {
  it('acepta los cuatro puestos y nada más', () => {
    for (const puesto of PUESTOS) expect(esPuesto(puesto)).toBe(true)
    expect(esPuesto('PUERTA')).toBe(false)
    expect(esPuesto('')).toBe(false)
  })
})

describe('puestoDe', () => {
  it('da el puesto de esa respuesta', () => {
    expect(puestoDe(DISPONIBILIDAD_MARTA, [PUESTO_DE_MARTA])).toBe('LAVADO_MENAJE')
  })

  it('sin asignación no hay puesto', () => {
    expect(puestoDe(DISPONIBILIDAD_CARLOS, [PUESTO_DE_MARTA])).toBeNull()
  })

  it('quien canceló no tiene puesto aunque el servidor lo conserve', () => {
    expect(puestoDe(DISPONIBILIDAD_ELENA, [PUESTO_DE_ELENA])).toBeNull()
  })
})

describe('sinPuesto', () => {
  it('deja solo a quienes confirmaron y no tienen puesto, en el mismo orden', () => {
    const otro = { ...DISPONIBILIDAD_CARLOS, id: 'dis-yolanda' }
    const respuestas = [DISPONIBILIDAD_CARLOS, DISPONIBILIDAD_MARTA, DISPONIBILIDAD_ELENA, otro]

    expect(sinPuesto(respuestas, [PUESTO_DE_MARTA, PUESTO_DE_ELENA])).toEqual([
      DISPONIBILIDAD_CARLOS,
      otro,
    ])
  })

  it('con todos asignados queda vacío', () => {
    expect(sinPuesto([DISPONIBILIDAD_MARTA], [PUESTO_DE_MARTA])).toEqual([])
  })
})

describe('admitePuestos', () => {
  it('se asigna en turnos de hoy y de días siguientes', () => {
    expect(admitePuestos(CONVOCATORIA_HOY, HOY)).toBe(true)
    expect(admitePuestos(CONVOCATORIA_SABADO, HOY)).toBe(true)
  })

  it('no en turnos pasados ni cancelados', () => {
    expect(admitePuestos({ ...CONVOCATORIA_SABADO, fecha: '2026-11-30' }, HOY)).toBe(false)
    expect(admitePuestos({ ...CONVOCATORIA_SABADO, estado: 'CANCELADA' }, HOY)).toBe(false)
  })
})

describe('miPuestoEn', () => {
  it('busca el puesto del voluntario en ese turno', () => {
    expect(miPuestoEn(CONVOCATORIA_SABADO.id, [PUESTO_DE_MARTA])).toBe('LAVADO_MENAJE')
    expect(miPuestoEn(CONVOCATORIA_HOY.id, [PUESTO_DE_MARTA])).toBeNull()
  })
})

describe('turnosDeHoy', () => {
  const temprano = { ...CONVOCATORIA_HOY, id: 'con-hoy-manana', horaInicio: '08:00' }
  const puestoTemprano: Asignacion = {
    ...PUESTO_DE_MARTA,
    idConvocatoria: temprano.id,
    puesto: 'COCINA_PESAJE',
  }

  it('da los turnos de hoy, del más temprano al más tarde, con su puesto', () => {
    expect(turnosDeHoy([CONVOCATORIA_HOY, temprano], [puestoTemprano], HOY)).toEqual([
      { convocatoria: temprano, puesto: 'COCINA_PESAJE' },
      { convocatoria: CONVOCATORIA_HOY, puesto: null },
    ])
  })

  it('deja por fuera otros días y los turnos cancelados', () => {
    const cancelado = { ...temprano, estado: 'CANCELADA' as const }

    expect(turnosDeHoy([CONVOCATORIA_SABADO, cancelado], [], HOY)).toEqual([])
  })

  it('no cambia la lista original', () => {
    const original = [CONVOCATORIA_HOY, temprano]

    turnosDeHoy(original, [], HOY)

    expect(original[0]).toBe(CONVOCATORIA_HOY)
  })
})

describe('PuestoYaAsignado', () => {
  it('se reconoce por su tipo y conserva la causa', () => {
    const causa = new Error('409')

    expect(new PuestoYaAsignado(causa).cause).toBe(causa)
    expect(esPuestoYaAsignado(new PuestoYaAsignado())).toBe(true)
    expect(esPuestoYaAsignado(new Error('otro'))).toBe(false)
  })
})
