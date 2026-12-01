import { describe, expect, it } from 'vitest'
import { DescarteInvalido } from '@/modules/descartes/domain/DescarteInvalido.ts'
import { esMotivoDeDescarte } from '@/modules/descartes/domain/motivoDeDescarte.ts'
import {
  erroresDeDescarte,
  estaCompleto,
  LARGO_MAXIMO_EVALUADO_POR,
  limpiarEvaluadoPor,
} from '@/modules/descartes/domain/reglasDeDescarte.ts'
import { DATOS_POLLO, EXISTENCIA_POLLO } from '../datosDePrueba.ts'

describe('erroresDeDescarte', () => {
  it('no encuentra errores cuando están todos los datos', () => {
    expect(erroresDeDescarte(DATOS_POLLO, EXISTENCIA_POLLO)).toEqual({})
    expect(estaCompleto(DATOS_POLLO, EXISTENCIA_POLLO)).toBe(true)
  })

  it('señala todo lo que falta al mismo tiempo', () => {
    const vacio = { ...DATOS_POLLO, cantidad: 0, motivo: '', idAutorizador: '' }

    expect(erroresDeDescarte(vacio, EXISTENCIA_POLLO)).toEqual({
      cantidad: 'no-es-positiva',
      motivo: 'sin-elegir',
      autorizador: 'sin-elegir',
    })
    expect(estaCompleto(vacio, EXISTENCIA_POLLO)).toBe(false)
  })

  it.each([0, -1, Number.NaN, Number.POSITIVE_INFINITY])('%d no es una cantidad', (cantidad) => {
    expect(erroresDeDescarte({ ...DATOS_POLLO, cantidad }, EXISTENCIA_POLLO)).toEqual({
      cantidad: 'no-es-positiva',
    })
  })

  it('acepta hasta dos decimales', () => {
    expect(erroresDeDescarte({ ...DATOS_POLLO, cantidad: 0.07 }, EXISTENCIA_POLLO)).toEqual({})
    expect(erroresDeDescarte({ ...DATOS_POLLO, cantidad: 1.255 }, EXISTENCIA_POLLO)).toEqual({
      cantidad: 'muchos-decimales',
    })
  })

  it('permite descartar todo lo que queda, pero no más', () => {
    expect(
      erroresDeDescarte({ ...DATOS_POLLO, cantidad: EXISTENCIA_POLLO }, EXISTENCIA_POLLO),
    ).toEqual({})
    expect(erroresDeDescarte({ ...DATOS_POLLO, cantidad: 12.51 }, EXISTENCIA_POLLO)).toEqual({
      cantidad: 'supera-existencia',
    })
  })

  it('no deja descartar de un lote que ya no tiene existencia', () => {
    expect(erroresDeDescarte(DATOS_POLLO, 0)).toEqual({ cantidad: 'supera-existencia' })
  })

  it('solo acepta los motivos del catálogo', () => {
    expect(erroresDeDescarte({ ...DATOS_POLLO, motivo: 'OTRO' }, EXISTENCIA_POLLO)).toEqual({
      motivo: 'sin-elegir',
    })
  })

  it('exige la Coordinadora que autorizó', () => {
    expect(erroresDeDescarte({ ...DATOS_POLLO, idAutorizador: '' }, EXISTENCIA_POLLO)).toEqual({
      autorizador: 'sin-elegir',
    })
  })

  it('«Evaluado por» es opcional y llega hasta el máximo sin contar espacios sobrantes', () => {
    const justo = `  ${'a'.repeat(LARGO_MAXIMO_EVALUADO_POR)}  `
    const largo = 'a'.repeat(LARGO_MAXIMO_EVALUADO_POR + 1)

    expect(erroresDeDescarte({ ...DATOS_POLLO, evaluadoPor: null }, EXISTENCIA_POLLO)).toEqual({})
    expect(erroresDeDescarte({ ...DATOS_POLLO, evaluadoPor: justo }, EXISTENCIA_POLLO)).toEqual({})
    expect(erroresDeDescarte({ ...DATOS_POLLO, evaluadoPor: largo }, EXISTENCIA_POLLO)).toEqual({
      evaluadoPor: 'muy-largo',
    })
  })
})

describe('limpiarEvaluadoPor', () => {
  it('quita los espacios sobrantes', () => {
    expect(limpiarEvaluadoPor('  Don   Jairo \n')).toBe('Don Jairo')
  })

  it.each([null, '', '   '])('deja nulo lo que no trae texto («%s»)', (texto) => {
    expect(limpiarEvaluadoPor(texto)).toBeNull()
  })
})

describe('esMotivoDeDescarte', () => {
  it.each([
    'VENCIMIENTO_FECHA',
    'DESCOMPOSICION_FISICA',
    'FALLO_CADENA_FRIO',
    'CONTAMINACION_CRUZADA',
    'ROTURA_EMPAQUE',
  ])('%s es un motivo que se puede registrar', (motivo) => {
    expect(esMotivoDeDescarte(motivo)).toBe(true)
  })

  it.each(['', 'OTRO'])('«%s» no lo es', (motivo) => {
    expect(esMotivoDeDescarte(motivo)).toBe(false)
  })
})

describe('DescarteInvalido', () => {
  it('guarda qué campos están mal', () => {
    const error = new DescarteInvalido({ cantidad: 'supera-existencia', motivo: 'sin-elegir' })

    expect(error.errores).toEqual({ cantidad: 'supera-existencia', motivo: 'sin-elegir' })
    expect(error.message).toContain('cantidad, motivo')
  })
})
