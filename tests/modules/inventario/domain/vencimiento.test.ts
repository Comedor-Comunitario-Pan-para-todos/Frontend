import { describe, expect, it } from 'vitest'
import { diasParaVencer, nivelDeVencimiento } from '@/modules/inventario/domain/vencimiento.ts'

const HOY = '2026-11-29'

describe('diasParaVencer', () => {
  it.each([
    ['2026-11-29', 0],
    ['2026-11-30', 1],
    ['2026-12-14', 15],
    ['2026-11-28', -1],
    ['2027-11-29', 365],
  ])('el %s faltan %i días', (vencimiento, dias) => {
    expect(diasParaVencer(vencimiento, HOY)).toBe(dias)
  })

  it('cuenta bien a través de un año bisiesto', () => {
    expect(diasParaVencer('2028-03-01', '2028-02-28')).toBe(2)
  })
})

describe('nivelDeVencimiento', () => {
  it.each([
    ['2026-11-28', 'vencido'],
    ['2026-11-29', 'critico'],
    ['2026-12-02', 'critico'],
    ['2026-12-03', 'proximo'],
    ['2026-12-14', 'proximo'],
    ['2026-12-15', 'seguro'],
  ] as const)('un lote que vence el %s está %s', (vencimiento, nivel) => {
    expect(nivelDeVencimiento(vencimiento, HOY)).toBe(nivel)
  })
})
