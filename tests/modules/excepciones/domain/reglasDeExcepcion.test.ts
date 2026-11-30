import { describe, expect, it } from 'vitest'
import { esTipoExcepcion } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import {
  erroresDeExcepcion,
  esCantidadValida,
  estaCompleta,
  LARGO_MAXIMO_JUSTIFICACION,
  limpiarJustificacion,
} from '@/modules/excepciones/domain/reglasDeExcepcion.ts'
import { DATOS_ROSA } from '../datosDePrueba.ts'

describe('erroresDeExcepcion', () => {
  it('no encuentra errores cuando están todos los datos', () => {
    expect(erroresDeExcepcion(DATOS_ROSA)).toEqual({})
    expect(estaCompleta(DATOS_ROSA)).toBe(true)
  })

  it('señala todo lo que falta al mismo tiempo', () => {
    const vacio = { ...DATOS_ROSA, tipo: '', cantidad: 0, justificacion: '', idAutorizador: '' }

    expect(erroresDeExcepcion(vacio)).toEqual({
      tipo: 'sin-elegir',
      cantidad: 'no-es-entero-positivo',
      justificacion: 'vacia',
      autorizador: 'sin-elegir',
    })
    expect(estaCompleta(vacio)).toBe(false)
  })

  it.each(['', '   ', '\n\t'])('exige la justificación («%s»)', (justificacion) => {
    expect(erroresDeExcepcion({ ...DATOS_ROSA, justificacion })).toEqual({ justificacion: 'vacia' })
  })

  it('exige la Coordinadora que autorizó', () => {
    expect(erroresDeExcepcion({ ...DATOS_ROSA, idAutorizador: '' })).toEqual({
      autorizador: 'sin-elegir',
    })
  })

  it('la justificación llega hasta el máximo, sin contar los espacios de los extremos', () => {
    const justa = `  ${'a'.repeat(LARGO_MAXIMO_JUSTIFICACION)}  `
    const larga = 'a'.repeat(LARGO_MAXIMO_JUSTIFICACION + 1)

    expect(erroresDeExcepcion({ ...DATOS_ROSA, justificacion: justa })).toEqual({})
    expect(erroresDeExcepcion({ ...DATOS_ROSA, justificacion: larga })).toEqual({
      justificacion: 'muy-larga',
    })
  })
})

describe('esCantidadValida', () => {
  it.each([1, 2, 30])('%d es válida', (cantidad) => {
    expect(esCantidadValida(cantidad)).toBe(true)
  })

  it.each([0, -1, 1.5, Number.NaN])('%d no es válida', (cantidad) => {
    expect(esCantidadValida(cantidad)).toBe(false)
  })
})

describe('limpiarJustificacion', () => {
  it('quita los espacios de los extremos', () => {
    expect(limpiarJustificacion('  Familia numerosa. \n')).toBe('Familia numerosa.')
  })
})

describe('esTipoExcepcion', () => {
  it.each(['RACION_EXTRA', 'MERCADO_LLEVAR'])('%s es un tipo que se puede registrar', (tipo) => {
    expect(esTipoExcepcion(tipo)).toBe(true)
  })

  it.each(['', 'DIETA_ESPECIAL'])('«%s» no lo es', (tipo) => {
    expect(esTipoExcepcion(tipo)).toBe(false)
  })
})
