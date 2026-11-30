import { describe, expect, it, vi } from 'vitest'
import type { InventarioRepository } from '@/modules/inventario/application/ports/InventarioRepository.ts'
import { crearRegistrarLote } from '@/modules/inventario/application/registrarLote.ts'
import { LoteInvalido } from '@/modules/inventario/domain/LoteInvalido.ts'
import { HOY, LOTE, NUEVO_LOTE } from '../datosDePrueba.ts'

function crear(registrar = vi.fn().mockResolvedValue(LOTE)) {
  const repositorio: InventarioRepository = { consultar: vi.fn(), registrar }
  return { registrarLote: crearRegistrarLote({ repositorio, hoy: () => HOY }), repositorio }
}

describe('registrarLote', () => {
  it('registra el lote y devuelve el que quedó en el servidor', async () => {
    const { registrarLote, repositorio } = crear()

    await expect(registrarLote(NUEVO_LOTE)).resolves.toBe(LOTE)
    expect(repositorio.registrar).toHaveBeenCalledExactlyOnceWith(NUEVO_LOTE)
  })

  it('envía el lote sin espacios sobrantes', async () => {
    const { registrarLote, repositorio } = crear()

    await registrarLote({ ...NUEVO_LOTE, insumo: ' Arroz  Diana ', donante: '  ' })

    expect(repositorio.registrar).toHaveBeenCalledWith({
      ...NUEVO_LOTE,
      insumo: 'Arroz Diana',
      donante: null,
    })
  })

  it('compara las fechas con el día de hoy', async () => {
    const { registrarLote, repositorio } = crear()

    await expect(registrarLote({ ...NUEVO_LOTE, fechaRecepcion: '2026-11-30' })).rejects.toThrow(
      LoteInvalido,
    )
    expect(repositorio.registrar).not.toHaveBeenCalled()
  })

  it.each([{ insumo: '   ' }, { cantidad: 0 }, { fechaVencimiento: '2026-11-01' }])(
    'no llama al servidor con un lote inválido: %o',
    async (cambio) => {
      const { registrarLote, repositorio } = crear()

      const resultado = registrarLote({ ...NUEVO_LOTE, ...cambio })

      await expect(resultado).rejects.toBeInstanceOf(LoteInvalido)
      expect(repositorio.registrar).not.toHaveBeenCalled()
    },
  )

  it('deja pasar el fallo del servidor', async () => {
    const { registrarLote } = crear(vi.fn().mockRejectedValue(new Error('caído')))

    await expect(registrarLote(NUEVO_LOTE)).rejects.toThrow('caído')
  })
})
