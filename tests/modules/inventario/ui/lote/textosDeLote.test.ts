import { describe, expect, it } from 'vitest'
import { formatearCantidad, formatearFecha } from '@/modules/inventario/ui/lote/textosDeLote.ts'

describe('formatearCantidad', () => {
  it.each([
    [12.5, 'KG', '12,5 kg'],
    [250, 'G', '250 g'],
    [1, 'L', '1 L'],
    [500, 'ML', '500 mL'],
    [1, 'UNIDAD', '1 unidad'],
    [48, 'UNIDAD', '48 unidades'],
    [0, 'UNIDAD', '0 unidades'],
    [1500, 'KG', '1.500 kg'],
  ] as const)('%d %s se lee «%s»', (cantidad, unidad, texto) => {
    expect(formatearCantidad(cantidad, unidad)).toBe(texto)
  })
})

describe('formatearFecha', () => {
  it.each([
    ['2027-05-30', '30 may 2027'],
    ['2026-01-01', '1 ene 2026'],
    ['2026-12-31', '31 dic 2026'],
  ])('%s se lee «%s», sin correrse de día', (fecha, texto) => {
    expect(formatearFecha(fecha)).toBe(texto)
  })
})
