import { describe, expect, it } from 'vitest'
import { ExcepcionInvalida } from '@/modules/excepciones/domain/ExcepcionInvalida.ts'
import {
  esTurnoConExcepcion,
  TurnoConExcepcion,
} from '@/modules/excepciones/domain/TurnoConExcepcion.ts'

describe('ExcepcionInvalida', () => {
  it('guarda qué campos están mal', () => {
    const error = new ExcepcionInvalida({ justificacion: 'vacia', autorizador: 'sin-elegir' })

    expect(error.errores).toEqual({ justificacion: 'vacia', autorizador: 'sin-elegir' })
    expect(error.message).toContain('justificacion, autorizador')
  })
})

describe('TurnoConExcepcion', () => {
  it('se reconoce por su tipo y conserva la causa', () => {
    const causa = new Error('409')

    expect(new TurnoConExcepcion(causa).cause).toBe(causa)
    expect(esTurnoConExcepcion(new TurnoConExcepcion())).toBe(true)
    expect(esTurnoConExcepcion(new Error('otro'))).toBe(false)
  })
})
