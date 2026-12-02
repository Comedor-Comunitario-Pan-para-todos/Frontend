import { describe, expect, it } from 'vitest'
import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'
import { filasDelBalance, sinMovimientos } from '@/modules/reportes/domain/balanceDelMes.ts'

const VACIO: BalanceDonaciones = {
  periodo: '2026-11',
  alcance: 'COMEDOR',
  donacionesRecibidas: 0,
  kilosRecibidos: 0,
  usosRegistrados: 0,
  descartesRegistrados: 0,
  porUnidad: [],
}

describe('filasDelBalance', () => {
  it('ordena las unidades como el inventario y quita las que no tuvieron movimiento', () => {
    const balance: BalanceDonaciones = {
      ...VACIO,
      porUnidad: [
        { unidad: 'UNIDAD', recibido: 10, usado: 0, descartado: 0 },
        { unidad: 'G', recibido: 0, usado: 0, descartado: 0 },
        { unidad: 'L', recibido: 0, usado: 4, descartado: 0 },
        { unidad: 'KG', recibido: 0, usado: 0, descartado: 1.5 },
      ],
    }

    expect(filasDelBalance(balance).map(({ unidad }) => unidad)).toEqual(['KG', 'L', 'UNIDAD'])
  })

  it('al Donante solo le muestra las unidades que entregó', () => {
    const balance: BalanceDonaciones = {
      ...VACIO,
      alcance: 'DONANTE',
      porUnidad: [
        { unidad: 'KG', recibido: 12, usado: 0, descartado: 0 },
        { unidad: 'L', recibido: 0, usado: 3, descartado: 0 },
      ],
    }

    expect(filasDelBalance(balance).map(({ unidad }) => unidad)).toEqual(['KG'])
  })
})

describe('sinMovimientos', () => {
  it('es cierto cuando el mes no tiene donaciones, usos ni descartes', () => {
    expect(sinMovimientos(VACIO)).toBe(true)
  })

  it.each([
    ['una donación', { donacionesRecibidas: 1 }],
    ['un uso', { usosRegistrados: 1 }],
    ['un descarte', { descartesRegistrados: 1 }],
    [
      'una cantidad',
      { porUnidad: [{ unidad: 'KG' as const, recibido: 0, usado: 2, descartado: 0 }] },
    ],
  ])('es falso con %s', (_caso, cambio) => {
    expect(sinMovimientos({ ...VACIO, ...cambio })).toBe(false)
  })

  it('para el Donante no cuentan los usos ni los descartes del comedor', () => {
    expect(sinMovimientos({ ...VACIO, alcance: 'DONANTE', usosRegistrados: 9 })).toBe(true)
  })
})
