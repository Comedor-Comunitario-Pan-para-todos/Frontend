import { describe, expect, it } from 'vitest'
import { limpiarNuevoLote } from '@/modules/inventario/domain/limpiarNuevoLote.ts'
import { NUEVO_LOTE } from '../datosDePrueba.ts'

describe('limpiarNuevoLote', () => {
  it('quita los espacios sobrantes del insumo y la categoría', () => {
    const limpio = limpiarNuevoLote({
      ...NUEVO_LOTE,
      insumo: '  Arroz    Diana ',
      categoria: ' Granos  y cereales ',
    })

    expect(limpio.insumo).toBe('Arroz Diana')
    expect(limpio.categoria).toBe('Granos y cereales')
  })

  it('deja en nulo el código, el donante y las observaciones que quedan vacíos', () => {
    const limpio = limpiarNuevoLote({
      ...NUEVO_LOTE,
      codigo: '   ',
      donante: '',
      observaciones: ' \n ',
    })

    expect(limpio).toMatchObject({ codigo: null, donante: null, observaciones: null })
  })

  it('conserva los opcionales escritos, sin espacios de más', () => {
    const limpio = limpiarNuevoLote({
      ...NUEVO_LOTE,
      codigo: ' LOT-01 ',
      donante: ' Fruver  El Paisa ',
      observaciones: 'Bultos   sellados',
    })

    expect(limpio).toMatchObject({
      codigo: 'LOT-01',
      donante: 'Fruver El Paisa',
      observaciones: 'Bultos sellados',
    })
  })

  it('no toca la cantidad, la unidad ni las fechas', () => {
    const { cantidad, unidad, fechaRecepcion, fechaVencimiento } = limpiarNuevoLote(NUEVO_LOTE)

    expect({ cantidad, unidad, fechaRecepcion, fechaVencimiento }).toEqual({
      cantidad: NUEVO_LOTE.cantidad,
      unidad: NUEVO_LOTE.unidad,
      fechaRecepcion: NUEVO_LOTE.fechaRecepcion,
      fechaVencimiento: NUEVO_LOTE.fechaVencimiento,
    })
  })
})
