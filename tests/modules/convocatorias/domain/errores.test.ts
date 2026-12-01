import { describe, expect, it } from 'vitest'
import { ConvocatoriaInvalida } from '@/modules/convocatorias/domain/ConvocatoriaInvalida.ts'
import {
  ConvocatoriaRepetida,
  esConvocatoriaRepetida,
} from '@/modules/convocatorias/domain/ConvocatoriaRepetida.ts'
import { MotivoInvalido } from '@/modules/convocatorias/domain/MotivoInvalido.ts'
import { esSinCupo, SinCupo } from '@/modules/convocatorias/domain/SinCupo.ts'

describe('ConvocatoriaInvalida', () => {
  it('guarda qué campos están mal', () => {
    const error = new ConvocatoriaInvalida({ fecha: 'pasada', franja: 'sin-elegir' })

    expect(error.errores).toEqual({ fecha: 'pasada', franja: 'sin-elegir' })
    expect(error.message).toContain('fecha, franja')
  })
})

describe('MotivoInvalido', () => {
  it('guarda qué tiene mal el motivo', () => {
    expect(new MotivoInvalido('vacio').error).toBe('vacio')
  })
})

describe('ConvocatoriaRepetida', () => {
  it('se reconoce por su tipo y conserva la causa', () => {
    const causa = new Error('409')

    expect(new ConvocatoriaRepetida(causa).cause).toBe(causa)
    expect(esConvocatoriaRepetida(new ConvocatoriaRepetida())).toBe(true)
    expect(esConvocatoriaRepetida(new Error('otro'))).toBe(false)
  })
})

describe('SinCupo', () => {
  it('se reconoce por su tipo y conserva la causa', () => {
    const causa = new Error('400')

    expect(new SinCupo(causa).cause).toBe(causa)
    expect(esSinCupo(new SinCupo())).toBe(true)
    expect(esSinCupo(new Error('otro'))).toBe(false)
  })
})
