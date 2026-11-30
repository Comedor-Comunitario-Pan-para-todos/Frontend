import { describe, expect, it } from 'vitest'
import { formatearNumeroTurno } from '@/shared/domain/formatearNumeroTurno.ts'

describe('formatearNumeroTurno', () => {
  it('completa con ceros hasta tres cifras', () => {
    expect(formatearNumeroTurno(1)).toBe('#001')
    expect(formatearNumeroTurno(43)).toBe('#043')
  })

  it('no recorta los números de más de tres cifras', () => {
    expect(formatearNumeroTurno(1000)).toBe('#1000')
  })
})
