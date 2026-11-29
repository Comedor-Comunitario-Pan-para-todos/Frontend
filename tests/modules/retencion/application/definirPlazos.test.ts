import { describe, expect, it, vi } from 'vitest'
import { crearDefinirPlazos } from '@/modules/retencion/application/definirPlazos.ts'
import type { RetencionRepository } from '@/modules/retencion/application/ports/RetencionRepository.ts'
import { PlazosInvalidos } from '@/modules/retencion/domain/PlazosInvalidos.ts'
import { POLITICA } from '../datosDePrueba.ts'

function crear(guardarPlazos = vi.fn().mockResolvedValue(POLITICA)) {
  const repositorio: RetencionRepository = { consultar: vi.fn(), guardarPlazos }
  return { definir: crearDefinirPlazos({ repositorio }), repositorio }
}

describe('definirPlazos', () => {
  it('guarda los plazos y devuelve la política que quedó en el servidor', async () => {
    const { definir, repositorio } = crear()
    const plazos = { diasBasicos: 730, diasSensibles: 365 }

    await expect(definir(plazos)).resolves.toBe(POLITICA)
    expect(repositorio.guardarPlazos).toHaveBeenCalledExactlyOnceWith(plazos)
  })

  it('deja guardar aunque los datos sensibles duren más que los básicos', async () => {
    const { definir, repositorio } = crear()

    await definir({ diasBasicos: 365, diasSensibles: 540 })

    expect(repositorio.guardarPlazos).toHaveBeenCalledOnce()
  })

  it.each([
    { diasBasicos: 0, diasSensibles: 365 },
    { diasBasicos: 730, diasSensibles: -1 },
    { diasBasicos: 1.5, diasSensibles: 365 },
    { diasBasicos: Number.NaN, diasSensibles: 365 },
    { diasBasicos: 730, diasSensibles: 36_501 },
  ])('no llama al servidor con plazos inválidos: %o', async (plazos) => {
    const { definir, repositorio } = crear()

    const resultado = definir(plazos)

    await expect(resultado).rejects.toBeInstanceOf(PlazosInvalidos)
    await expect(resultado).rejects.toMatchObject({ plazos })
    expect(repositorio.guardarPlazos).not.toHaveBeenCalled()
  })

  it('deja pasar el fallo del servidor', async () => {
    const { definir } = crear(vi.fn().mockRejectedValue(new Error('caído')))

    await expect(definir({ diasBasicos: 730, diasSensibles: 365 })).rejects.toThrow('caído')
  })
})
