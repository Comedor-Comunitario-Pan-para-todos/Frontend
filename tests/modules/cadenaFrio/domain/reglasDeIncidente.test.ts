import { describe, expect, it } from 'vitest'
import {
  erroresDeIncidente,
  LARGO_MAXIMO_ACCION,
  LARGO_MAXIMO_INSUMO,
  limpiarInsumos,
  limpiarReporte,
  MAXIMO_DE_INSUMOS,
} from '@/modules/cadenaFrio/domain/reglasDeIncidente.ts'
import { REPORTE_NEVERA } from '../datosDePrueba.ts'

describe('erroresDeIncidente', () => {
  it('no encuentra errores en un reporte completo', () => {
    expect(erroresDeIncidente(REPORTE_NEVERA)).toEqual({})
  })

  it('acepta un reporte sin insumos afectados y con cero minutos', () => {
    expect(erroresDeIncidente({ ...REPORTE_NEVERA, insumosAfectados: [], minutos: 0 })).toEqual({})
  })

  it('señala todo lo que falta al mismo tiempo', () => {
    const vacio = {
      idEquipo: '',
      temperatura: Number.NaN,
      minutos: -1,
      insumosAfectados: [],
      accionCorrectiva: '',
    }

    expect(erroresDeIncidente(vacio)).toEqual({
      equipo: 'sin-elegir',
      temperatura: 'no-es-numero',
      minutos: 'no-es-valido',
      accionCorrectiva: 'vacia',
    })
  })

  it.each([
    [-50, undefined],
    [60, undefined],
    [-18.5, undefined],
    [-50.1, 'fuera-de-rango'],
    [60.1, 'fuera-de-rango'],
    [4.25, 'muchos-decimales'],
    [Number.POSITIVE_INFINITY, 'no-es-numero'],
  ])('la temperatura %d da %o', (temperatura, error) => {
    expect(erroresDeIncidente({ ...REPORTE_NEVERA, temperatura }).temperatura).toBe(error)
  })

  it.each([1.5, -1, 2_147_483_648])('%d no son minutos válidos', (minutos) => {
    expect(erroresDeIncidente({ ...REPORTE_NEVERA, minutos })).toEqual({ minutos: 'no-es-valido' })
  })

  it('no acepta más insumos de los que guarda el servidor', () => {
    const insumos = Array.from({ length: MAXIMO_DE_INSUMOS + 1 }, (_, i) => `Insumo ${i}`)

    expect(erroresDeIncidente({ ...REPORTE_NEVERA, insumosAfectados: insumos })).toEqual({
      insumos: 'demasiados',
    })
    expect(erroresDeIncidente({ ...REPORTE_NEVERA, insumosAfectados: insumos.slice(1) })).toEqual(
      {},
    )
  })

  it('no acepta un insumo de nombre muy largo', () => {
    const largo = 'a'.repeat(LARGO_MAXIMO_INSUMO)

    expect(erroresDeIncidente({ ...REPORTE_NEVERA, insumosAfectados: [largo] })).toEqual({})
    expect(erroresDeIncidente({ ...REPORTE_NEVERA, insumosAfectados: [`${largo}a`] })).toEqual({
      insumos: 'muy-largo',
    })
  })

  it('no acepta una acción correctiva muy larga', () => {
    const larga = 'a'.repeat(LARGO_MAXIMO_ACCION)

    expect(erroresDeIncidente({ ...REPORTE_NEVERA, accionCorrectiva: larga })).toEqual({})
    expect(erroresDeIncidente({ ...REPORTE_NEVERA, accionCorrectiva: `${larga}a` })).toEqual({
      accionCorrectiva: 'muy-larga',
    })
  })
})

describe('limpiarInsumos', () => {
  it('quita espacios de más, vacíos y repetidos sin importar mayúsculas', () => {
    expect(limpiarInsumos(['  Leche   entera ', '', '   ', 'leche ENTERA', 'Queso'])).toEqual([
      'Leche entera',
      'Queso',
    ])
  })
})

describe('limpiarReporte', () => {
  it('limpia los insumos y los espacios de la acción correctiva', () => {
    const sucio = {
      ...REPORTE_NEVERA,
      insumosAfectados: [' Leche entera', 'leche entera '],
      accionCorrectiva: '  Se pasó todo al congelador.  ',
    }

    expect(limpiarReporte(sucio)).toEqual({
      ...REPORTE_NEVERA,
      insumosAfectados: ['Leche entera'],
    })
  })
})
