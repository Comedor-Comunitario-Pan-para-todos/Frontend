import { describe, expect, it } from 'vitest'
import {
  formatearDuracion,
  formatearTemperatura,
} from '@/modules/cadenaFrio/ui/equipo/textosDeEquipo.ts'

describe('formatearDuracion', () => {
  it.each([
    [0, '0 min'],
    [45, '45 min'],
    [60, '1 h'],
    [90, '1 h 30 min'],
    [1500, '25 h'],
  ])('%d minutos se leen «%s»', (minutos, texto) => {
    expect(formatearDuracion(minutos)).toBe(texto)
  })
})

describe('formatearTemperatura', () => {
  it.each([
    [12.5, '12,5 °C'],
    [-18, '-18 °C'],
    [0, '0 °C'],
  ])('%d se lee «%s»', (grados, texto) => {
    expect(formatearTemperatura(grados)).toBe(texto)
  })
})
