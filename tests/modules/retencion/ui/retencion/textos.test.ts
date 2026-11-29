import { describe, expect, it } from 'vitest'
import { nombreDeOperador, textoDePlazo } from '@/modules/retencion/ui/retencion/textos.ts'

describe('textoDePlazo', () => {
  it.each([
    [1, '1 día'],
    [45, '45 días'],
    [30, '1 mes'],
    [540, '18 meses'],
    [365, '1 año'],
    [730, '2 años'],
  ])('%i días se leen «%s»', (dias, texto) => {
    expect(textoDePlazo(dias)).toBe(texto)
  })
})

describe('nombreDeOperador', () => {
  it('dice el nombre, o el cargo si el servidor no lo manda', () => {
    expect(nombreDeOperador('Lucía Rivera')).toBe('Lucía Rivera')
    expect(nombreDeOperador(null)).toBe('Coordinadora')
  })
})
