import { describe, expect, it } from 'vitest'
import {
  errorDeMotivo,
  LARGO_MAXIMO_MOTIVO,
  limpiarMotivo,
} from '@/modules/convocatorias/domain/motivoDeCancelacion.ts'

describe('errorDeMotivo', () => {
  it.each(['', '   ', '\n\t'])('exige el motivo («%s»)', (motivo) => {
    expect(errorDeMotivo(motivo)).toBe('vacio')
  })

  it('llega hasta el máximo, sin contar los espacios de los extremos', () => {
    expect(errorDeMotivo(`  ${'a'.repeat(LARGO_MAXIMO_MOTIVO)}  `)).toBeUndefined()
    expect(errorDeMotivo('a'.repeat(LARGO_MAXIMO_MOTIVO + 1))).toBe('muy-largo')
  })
})

describe('limpiarMotivo', () => {
  it('quita los espacios de los extremos', () => {
    expect(limpiarMotivo('  Me cambiaron el turno. \n')).toBe('Me cambiaron el turno.')
  })
})
