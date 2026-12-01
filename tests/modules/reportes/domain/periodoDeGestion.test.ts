import { describe, expect, it } from 'vitest'
import {
  esPeriodo,
  hayPeriodoSiguiente,
  periodoAnterior,
  periodoDe,
  periodoSiguiente,
  periodosRecientes,
} from '@/modules/reportes/domain/periodoDeGestion.ts'

describe('periodo de gestión', () => {
  it.each(['2026-11', '2026-01', '2026-12'])('acepta %s', (texto) => {
    expect(esPeriodo(texto)).toBe(true)
  })

  it.each(['2026-13', '2026-00', '2026-1', '0999-05', '2026-11-30', ''])(
    'rechaza «%s»',
    (texto) => {
      expect(esPeriodo(texto)).toBe(false)
    },
  )

  it('toma el mes de una fecha', () => {
    expect(periodoDe('2026-11-30')).toBe('2026-11')
  })

  it('pasa al mes anterior y al siguiente, también entre años', () => {
    expect(periodoAnterior('2026-11')).toBe('2026-10')
    expect(periodoAnterior('2026-01')).toBe('2025-12')
    expect(periodoSiguiente('2026-11')).toBe('2026-12')
    expect(periodoSiguiente('2026-12')).toBe('2027-01')
  })

  it('lista los últimos meses empezando por el actual', () => {
    expect(periodosRecientes('2026-02-14', 4)).toEqual(['2026-02', '2026-01', '2025-12', '2025-11'])
  })

  it('no deja pasar a un mes que todavía no empieza', () => {
    expect(hayPeriodoSiguiente('2026-10', '2026-11-30')).toBe(true)
    expect(hayPeriodoSiguiente('2026-11', '2026-11-30')).toBe(false)
    expect(hayPeriodoSiguiente('2026-11', '2026-12-01')).toBe(true)
  })
})
