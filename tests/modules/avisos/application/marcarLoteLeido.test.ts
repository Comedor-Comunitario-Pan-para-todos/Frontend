import { describe, expect, it, vi } from 'vitest'
import { crearMarcarLoteLeido } from '@/modules/avisos/application/marcarLoteLeido.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

describe('marcarLoteLeido', () => {
  it('marca todos los avisos del lote', async () => {
    const marcarLeido = vi.fn().mockResolvedValue(undefined)

    await crearMarcarLoteLeido({ repositorio: repositorioDePrueba({ marcarLeido }) })({
      idsDeAvisos: ['a', 'b'],
    })

    expect(marcarLeido.mock.calls).toEqual([['a'], ['b']])
  })

  it('falla si no se pudo marcar alguno', async () => {
    const marcarLeido = vi
      .fn()
      .mockResolvedValueOnce(undefined)
      .mockRejectedValueOnce(new Error('sin conexión'))

    const marcar = crearMarcarLoteLeido({ repositorio: repositorioDePrueba({ marcarLeido }) })

    await expect(marcar({ idsDeAvisos: ['a', 'b'] })).rejects.toThrow('sin conexión')
  })
})
