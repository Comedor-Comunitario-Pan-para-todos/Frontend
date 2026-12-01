import { describe, expect, it } from 'vitest'
import { nombreDelPeriodo } from '@/modules/reportes/ui/gestion/nombreDelPeriodo.ts'

describe('nombreDelPeriodo', () => {
  it.each([
    ['2026-11', 'noviembre de 2026'],
    ['2026-01', 'enero de 2026'],
    ['2025-12', 'diciembre de 2025'],
  ])('%s se lee «%s»', (periodo, nombre) => {
    expect(nombreDelPeriodo(periodo)).toBe(nombre)
  })
})
