import { describe, expect, it } from 'vitest'
import { esNuevoLoteValido } from '@/modules/inventario/domain/esNuevoLoteValido.ts'
import { HOY, NUEVO_LOTE } from '../datosDePrueba.ts'

describe('esNuevoLoteValido', () => {
  it('acepta un lote completo', () => {
    expect(esNuevoLoteValido(NUEVO_LOTE, HOY)).toBe(true)
  })

  it('acepta cantidades con decimales', () => {
    expect(esNuevoLoteValido({ ...NUEVO_LOTE, cantidad: 2.5 }, HOY)).toBe(true)
  })

  it.each([
    ['sin insumo', { insumo: '' }],
    ['sin categoría', { categoria: '' }],
    ['con cantidad cero', { cantidad: 0 }],
    ['con cantidad negativa', { cantidad: -3 }],
    ['con cantidad que no es un número', { cantidad: Number.NaN }],
    ['con cantidad infinita', { cantidad: Number.POSITIVE_INFINITY }],
    ['recibido en el futuro', { fechaRecepcion: '2026-11-30' }],
    ['que vence el día que se recibe', { fechaVencimiento: '2026-11-28' }],
  ])('rechaza un lote %s', (_caso, cambio) => {
    expect(esNuevoLoteValido({ ...NUEVO_LOTE, ...cambio }, HOY)).toBe(false)
  })
})
