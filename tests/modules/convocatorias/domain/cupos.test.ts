import { describe, expect, it } from 'vitest'
import {
  admiteVoluntarios,
  cuposLibres,
  estaLlena,
  situacionDelVoluntario,
} from '@/modules/convocatorias/domain/cupos.ts'
import {
  CONVOCATORIA_HOY,
  CONVOCATORIA_SABADO,
  DISPONIBILIDAD_CARLOS,
  DISPONIBILIDAD_ELENA,
} from '../datosDePrueba.ts'

describe('cuposLibres', () => {
  it('resta los confirmados', () => {
    expect(cuposLibres(CONVOCATORIA_SABADO)).toBe(2)
    expect(estaLlena(CONVOCATORIA_SABADO)).toBe(false)
  })

  it('nunca es negativo aunque el servidor confirme de más', () => {
    const pasada = { cupos: 3, cuposConfirmados: 4 }

    expect(cuposLibres(pasada)).toBe(0)
    expect(estaLlena(pasada)).toBe(true)
  })
})

describe('admiteVoluntarios', () => {
  it('solo si está abierta y le quedan cupos', () => {
    expect(admiteVoluntarios(CONVOCATORIA_SABADO)).toBe(true)
    expect(admiteVoluntarios(CONVOCATORIA_HOY)).toBe(false)
    expect(admiteVoluntarios({ ...CONVOCATORIA_SABADO, estado: 'CERRADA' })).toBe(false)
  })
})

describe('situacionDelVoluntario', () => {
  it('confirmada, aunque ya no queden cupos', () => {
    expect(situacionDelVoluntario(CONVOCATORIA_HOY, DISPONIBILIDAD_CARLOS)).toBe('CONFIRMADA')
  })

  it('con cupo si no ha respondido o si canceló', () => {
    expect(situacionDelVoluntario(CONVOCATORIA_SABADO, null)).toBe('CON_CUPO')
    expect(situacionDelVoluntario(CONVOCATORIA_SABADO, DISPONIBILIDAD_ELENA)).toBe('CON_CUPO')
  })

  it('sin cupo cuando se llenó', () => {
    expect(situacionDelVoluntario(CONVOCATORIA_HOY, null)).toBe('SIN_CUPO')
  })
})
