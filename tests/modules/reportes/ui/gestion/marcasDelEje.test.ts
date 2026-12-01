import { describe, expect, it } from 'vitest'
import { marcasDelEje } from '@/modules/reportes/ui/gestion/marcasDelEje.ts'

describe('marcasDelEje', () => {
  it.each([
    [0, [0]],
    [1, [0, 1]],
    [3, [0, 1, 2, 3]],
    [7, [0, 2, 4, 6, 8]],
    [9, [0, 5, 10]],
    [51, [0, 20, 40, 60]],
    [60, [0, 20, 40, 60]],
    [180, [0, 50, 100, 150, 200]],
    [1450, [0, 500, 1000, 1500]],
  ])('con máximo %i marca %j', (maximo, marcas) => {
    expect(marcasDelEje(maximo)).toEqual(marcas)
  })
})
