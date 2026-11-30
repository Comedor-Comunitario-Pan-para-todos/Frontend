import { describe, expect, it } from 'vitest'
import {
  aNuevoLote,
  camposIniciales,
  crearEsquemaLote,
  type CamposLote,
} from '@/modules/inventario/ui/registro/esquemaLote.ts'
import { HOY } from '../../datosDePrueba.ts'

const VALIDOS: CamposLote = {
  ...camposIniciales(HOY),
  insumo: 'Arroz Diana',
  categoria: 'Granos y cereales',
  cantidad: '50',
  fechaVencimiento: '2027-05-30',
}

function errores(cambios: Partial<CamposLote>): Record<string, string> {
  const resultado = crearEsquemaLote(HOY).safeParse({ ...VALIDOS, ...cambios })
  if (resultado.success) return {}
  return Object.fromEntries(
    resultado.error.issues.map((problema) => [String(problema.path[0]), problema.message]),
  )
}

describe('esquema del lote', () => {
  it('acepta un lote completo', () => {
    expect(errores({})).toEqual({})
  })

  it('empieza con la recepción de hoy y en kilos', () => {
    expect(camposIniciales(HOY)).toMatchObject({ fechaRecepcion: HOY, unidad: 'KG' })
  })

  it.each([
    ['', 'Escriba el nombre del insumo.'],
    ['   ', 'Escriba el nombre del insumo.'],
    ['A', 'El nombre debe tener al menos 2 letras.'],
  ])('el insumo «%s» no sirve', (insumo, mensaje) => {
    expect(errores({ insumo })).toEqual({ insumo: mensaje })
  })

  it('pide una categoría de la lista', () => {
    expect(errores({ categoria: '' })).toEqual({ categoria: 'Elija la categoría del insumo.' })
    expect(errores({ categoria: 'Juguetes' })).toEqual({
      categoria: 'Elija la categoría del insumo.',
    })
  })

  it.each([
    ['', 'Escriba cuánto llegó.'],
    ['doce', 'Escriba solo números, con máximo 3 decimales. Ej.: 12,5'],
    ['1,2345', 'Escriba solo números, con máximo 3 decimales. Ej.: 12,5'],
    ['-3', 'Escriba solo números, con máximo 3 decimales. Ej.: 12,5'],
    ['0', 'La cantidad debe ser mayor que cero.'],
    ['0,000', 'La cantidad debe ser mayor que cero.'],
  ])('la cantidad «%s» no sirve', (cantidad, mensaje) => {
    expect(errores({ cantidad })).toEqual({ cantidad: mensaje })
  })

  it.each(['12,5', '12.5', '0,125', ' 7 '])('la cantidad «%s» sirve', (cantidad) => {
    expect(errores({ cantidad })).toEqual({})
  })

  it.each([
    ['', 'Escriba la fecha en que llegó el insumo.'],
    ['2026-02-30', 'Revise la fecha de recepción.'],
    ['2026-11-30', 'La fecha de recepción no puede ser posterior a hoy.'],
  ])('la recepción «%s» no sirve', (fechaRecepcion, mensaje) => {
    expect(errores({ fechaRecepcion })).toEqual({ fechaRecepcion: mensaje })
  })

  it.each([
    ['', 'Escriba la fecha de vencimiento del empaque.'],
    ['2027-13-01', 'Revise la fecha de vencimiento.'],
    [HOY, 'El vencimiento debe ser posterior a la fecha de recepción.'],
  ])('el vencimiento «%s» no sirve', (fechaVencimiento, mensaje) => {
    expect(errores({ fechaVencimiento })).toEqual({ fechaVencimiento: mensaje })
  })

  it('marca todos los campos que faltan a la vez', () => {
    expect(Object.keys(errores({ ...camposIniciales(HOY) }))).toEqual([
      'insumo',
      'categoria',
      'cantidad',
      'fechaVencimiento',
    ])
  })

  it('convierte la cantidad con coma decimal en número', () => {
    expect(aNuevoLote({ ...VALIDOS, cantidad: '12,5', codigo: 'LOT-1' })).toEqual({
      insumo: 'Arroz Diana',
      categoria: 'Granos y cereales',
      cantidad: 12.5,
      unidad: 'KG',
      fechaRecepcion: HOY,
      fechaVencimiento: '2027-05-30',
      codigo: 'LOT-1',
      donante: '',
      observaciones: '',
    })
  })
})
