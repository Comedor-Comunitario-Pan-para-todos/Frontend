import { describe, expect, it } from 'vitest'
import { esFechaCalendario } from '@/shared/domain/fechaCalendario.ts'

describe('esFechaCalendario', () => {
  it.each(['2026-11-19', '2024-02-29', '2026-01-01'])('%s es una fecha', (fecha) => {
    expect(esFechaCalendario(fecha)).toBe(true)
  })

  it.each(['', '19/11/2026', '2026-1-9', '2026-04-31', '2025-02-29', '2026-13-01'])(
    '%s no es una fecha',
    (texto) => {
      expect(esFechaCalendario(texto)).toBe(false)
    },
  )
})
