import { describe, expect, it } from 'vitest'
import {
  errorDePlazo,
  esPlazoEnDiasValido,
  esUnidadDePlazo,
  MAXIMO_DE_DIAS,
  plazoDesdeDias,
  plazoEnDias,
  UNIDADES_DE_PLAZO,
} from '@/modules/retencion/domain/plazo.ts'

describe('plazoEnDias', () => {
  it.each([
    [{ cantidad: 45, unidad: 'DIAS' }, 45],
    [{ cantidad: 18, unidad: 'MESES' }, 540],
    [{ cantidad: 2, unidad: 'ANIOS' }, 730],
  ] as const)('%o son %i días', (plazo, dias) => {
    expect(plazoEnDias(plazo)).toBe(dias)
  })
})

describe('plazoDesdeDias', () => {
  it.each([
    [365, { cantidad: 1, unidad: 'ANIOS' }],
    [730, { cantidad: 2, unidad: 'ANIOS' }],
    [540, { cantidad: 18, unidad: 'MESES' }],
    [360, { cantidad: 12, unidad: 'MESES' }],
    [45, { cantidad: 45, unidad: 'DIAS' }],
    [1, { cantidad: 1, unidad: 'DIAS' }],
  ] as const)('%i días se leen como %o', (dias, plazo) => {
    expect(plazoDesdeDias(dias)).toEqual(plazo)
  })

  it('abrir y guardar sin tocar nada no cambia los días', () => {
    for (const dias of [1, 30, 45, 360, 365, 10_950, MAXIMO_DE_DIAS]) {
      expect(plazoEnDias(plazoDesdeDias(dias))).toBe(dias)
    }
  })
})

describe('errorDePlazo', () => {
  it.each(['1', '2', ' 18 ', '007'])('acepta «%s»', (texto) => {
    expect(errorDePlazo(texto, 'MESES')).toBeNull()
  })

  it.each(['', '   '])('pide el plazo si está vacío («%s»)', (texto) => {
    expect(errorDePlazo(texto, 'ANIOS')).toBe('vacio')
  })

  it.each(['0', '00', '-2', '1.5', '1,5', 'dos', '1e2'])('rechaza «%s»', (texto) => {
    expect(errorDePlazo(texto, 'ANIOS')).toBe('no-es-entero-positivo')
  })

  it.each([
    ['100', 'ANIOS'],
    ['1216', 'MESES'],
    ['36500', 'DIAS'],
  ] as const)('%s %s todavía está dentro del máximo', (texto, unidad) => {
    expect(errorDePlazo(texto, unidad)).toBeNull()
  })

  it.each([
    ['101', 'ANIOS'],
    ['1217', 'MESES'],
    ['36501', 'DIAS'],
  ] as const)('%s %s pasa del máximo', (texto, unidad) => {
    expect(errorDePlazo(texto, unidad)).toBe('excede-el-maximo')
  })
})

describe('esPlazoEnDiasValido', () => {
  it.each([1, 365, MAXIMO_DE_DIAS])('%d es válido', (dias) => {
    expect(esPlazoEnDiasValido(dias)).toBe(true)
  })

  it.each([0, -1, 1.5, Number.NaN, MAXIMO_DE_DIAS + 1])('%d no es válido', (dias) => {
    expect(esPlazoEnDiasValido(dias)).toBe(false)
  })
})

describe('esUnidadDePlazo', () => {
  it('reconoce solo las unidades del formulario', () => {
    expect(UNIDADES_DE_PLAZO.every(esUnidadDePlazo)).toBe(true)
    expect(esUnidadDePlazo('SEMANAS')).toBe(false)
  })
})
