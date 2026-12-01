import { describe, expect, it } from 'vitest'
import {
  nombreDelDia,
  numeroDelDia,
  resumenDelDia,
} from '@/modules/reportes/ui/gestion/textosDelDia.ts'

describe('textos del día', () => {
  it('nombra el día sin correrse por la zona horaria', () => {
    expect(nombreDelDia('2026-11-03')).toBe('martes, 3 de noviembre')
    expect(nombreDelDia('2026-11-01')).toBe('domingo, 1 de noviembre')
  })

  it('el número del día es el del calendario', () => {
    expect(numeroDelDia('2026-11-01')).toBe('1')
    expect(numeroDelDia('2026-11-30')).toBe('30')
  })

  it.each([
    [41, 43, '41 raciones de 43 turnos'],
    [1, 1, '1 ración de 1 turno'],
    [0, 3, '0 raciones de 3 turnos'],
  ])('%i de %i se lee «%s»', (turnosAtendidos, turnosEmitidos, texto) => {
    expect(resumenDelDia({ fecha: '2026-11-03', turnosAtendidos, turnosEmitidos })).toBe(texto)
  })
})
