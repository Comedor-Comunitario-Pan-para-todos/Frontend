import { describe, expect, it, vi } from 'vitest'
import { crearRegistrarDescarte } from '@/modules/descartes/application/registrarDescarte.ts'
import { DescarteInvalido } from '@/modules/descartes/domain/DescarteInvalido.ts'
import { DATOS_POLLO, DESCARTE_POLLO, EXISTENCIA_POLLO } from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

describe('registrarDescarte', () => {
  it('guarda el descarte y devuelve el que registró el servidor', async () => {
    const repositorio = repositorioDePrueba({
      registrar: vi.fn().mockResolvedValue(DESCARTE_POLLO),
    })

    await expect(
      crearRegistrarDescarte({ repositorio })(DATOS_POLLO, EXISTENCIA_POLLO),
    ).resolves.toBe(DESCARTE_POLLO)
    expect(repositorio.registrar).toHaveBeenCalledWith(DATOS_POLLO)
  })

  it.each([
    ['  Don   Jairo,  cocinero ', 'Don Jairo, cocinero'],
    ['   ', null],
  ])('manda «Evaluado por» «%s» como %o', async (escrito, enviado) => {
    const repositorio = repositorioDePrueba({
      registrar: vi.fn().mockResolvedValue(DESCARTE_POLLO),
    })

    await crearRegistrarDescarte({ repositorio })(
      { ...DATOS_POLLO, evaluadoPor: escrito },
      EXISTENCIA_POLLO,
    )

    expect(repositorio.registrar).toHaveBeenCalledWith({ ...DATOS_POLLO, evaluadoPor: enviado })
  })

  it.each([
    [{ cantidad: EXISTENCIA_POLLO + 1 }, { cantidad: 'supera-existencia' }],
    [{ cantidad: 0 }, { cantidad: 'no-es-positiva' }],
    [{ idAutorizador: '' }, { autorizador: 'sin-elegir' }],
  ])('con %o no llama al servidor', async (cambio, errores) => {
    const repositorio = repositorioDePrueba()

    const intento = crearRegistrarDescarte({ repositorio })(
      { ...DATOS_POLLO, ...cambio },
      EXISTENCIA_POLLO,
    )

    await expect(intento).rejects.toBeInstanceOf(DescarteInvalido)
    await expect(intento).rejects.toMatchObject({ errores })
    expect(repositorio.registrar).not.toHaveBeenCalled()
  })

  it('deja pasar los errores del servidor', async () => {
    const falla = new Error('sin conexión')
    const repositorio = repositorioDePrueba({ registrar: vi.fn().mockRejectedValue(falla) })

    await expect(
      crearRegistrarDescarte({ repositorio })(DATOS_POLLO, EXISTENCIA_POLLO),
    ).rejects.toBe(falla)
  })
})
