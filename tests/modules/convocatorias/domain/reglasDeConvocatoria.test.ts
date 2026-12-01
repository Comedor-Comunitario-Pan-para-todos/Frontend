import { describe, expect, it } from 'vitest'
import { esFranja } from '@/modules/convocatorias/domain/Convocatoria.ts'
import {
  erroresDeConvocatoria,
  esHora,
  sePuedePublicar,
  sonCuposValidos,
} from '@/modules/convocatorias/domain/reglasDeConvocatoria.ts'
import { DATOS_SABADO, HOY } from '../datosDePrueba.ts'

describe('erroresDeConvocatoria', () => {
  it('no encuentra errores cuando están todos los datos', () => {
    expect(erroresDeConvocatoria(DATOS_SABADO, HOY)).toEqual({})
    expect(sePuedePublicar(DATOS_SABADO, HOY)).toBe(true)
  })

  it('señala todo lo que falta al mismo tiempo', () => {
    const vacio = { fecha: '', franja: '', horaInicio: '', horaFin: '', cupos: 0 }

    expect(erroresDeConvocatoria(vacio, HOY)).toEqual({
      fecha: 'vacia',
      franja: 'sin-elegir',
      horaInicio: 'vacia',
      horaFin: 'vacia',
      cupos: 'no-es-entero-positivo',
    })
    expect(sePuedePublicar(vacio, HOY)).toBe(false)
  })

  it.each([
    ['2026-11-30', 'pasada'],
    ['2026-02-30', 'invalida'],
    ['mañana', 'invalida'],
  ])('no acepta la fecha «%s»', (fecha, error) => {
    expect(erroresDeConvocatoria({ ...DATOS_SABADO, fecha }, HOY)).toEqual({ fecha: error })
  })

  it('acepta publicar para hoy mismo', () => {
    expect(erroresDeConvocatoria({ ...DATOS_SABADO, fecha: HOY }, HOY)).toEqual({})
  })

  it.each(['08:00', '07:59'])('no acepta terminar a las %s si empieza a las 08:00', (horaFin) => {
    expect(erroresDeConvocatoria({ ...DATOS_SABADO, horaFin }, HOY)).toEqual({
      horaFin: 'no-posterior-al-inicio',
    })
  })

  it('si falta la hora de inicio, no juzga la de fin', () => {
    expect(erroresDeConvocatoria({ ...DATOS_SABADO, horaInicio: '' }, HOY)).toEqual({
      horaInicio: 'vacia',
    })
  })

  it('señala las horas que no existen', () => {
    const horas = { horaInicio: '24:00', horaFin: '8:00' }

    expect(erroresDeConvocatoria({ ...DATOS_SABADO, ...horas }, HOY)).toEqual({
      horaInicio: 'invalida',
      horaFin: 'invalida',
    })
  })
})

describe('esHora', () => {
  it.each(['00:00', '08:30', '23:59'])('%s es una hora', (hora) => {
    expect(esHora(hora)).toBe(true)
  })

  it.each(['', '8:30', '24:00', '10:60', '08:30:00'])('«%s» no lo es', (hora) => {
    expect(esHora(hora)).toBe(false)
  })
})

describe('sonCuposValidos', () => {
  it.each([1, 6, 40])('%d es válido', (cupos) => {
    expect(sonCuposValidos(cupos)).toBe(true)
  })

  it.each([0, -1, 1.5, Number.NaN])('%d no es válido', (cupos) => {
    expect(sonCuposValidos(cupos)).toBe(false)
  })
})

describe('esFranja', () => {
  it('reconoce las tres franjas y nada más', () => {
    expect(esFranja('MEDIODIA_SERVICIO')).toBe(true)
    expect(esFranja('')).toBe(false)
    expect(esFranja('NOCHE')).toBe(false)
  })
})
