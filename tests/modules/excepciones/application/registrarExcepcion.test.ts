import { describe, expect, it, vi } from 'vitest'
import { crearRegistrarExcepcion } from '@/modules/excepciones/application/registrarExcepcion.ts'
import { ExcepcionInvalida } from '@/modules/excepciones/domain/ExcepcionInvalida.ts'
import { TurnoConExcepcion } from '@/modules/excepciones/domain/TurnoConExcepcion.ts'
import { DATOS_ROSA } from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

const REGISTRO = { id: 'exc-rosa', registradaEn: '2026-11-29T17:20:00.000Z' }

describe('registrarExcepcion', () => {
  it('guarda la excepción y devuelve lo que asignó el servidor', async () => {
    const repositorio = repositorioDePrueba({ registrar: vi.fn().mockResolvedValue(REGISTRO) })

    await expect(crearRegistrarExcepcion({ repositorio })(DATOS_ROSA)).resolves.toBe(REGISTRO)
    expect(repositorio.registrar).toHaveBeenCalledWith(DATOS_ROSA)
  })

  it('manda la justificación sin los espacios de los extremos', async () => {
    const repositorio = repositorioDePrueba({ registrar: vi.fn().mockResolvedValue(REGISTRO) })
    const justificacion = `  ${DATOS_ROSA.justificacion}\n`

    await crearRegistrarExcepcion({ repositorio })({ ...DATOS_ROSA, justificacion })

    expect(repositorio.registrar).toHaveBeenCalledWith(DATOS_ROSA)
  })

  it.each([
    [{ justificacion: '   ' }, { justificacion: 'vacia' }],
    [{ idAutorizador: '' }, { autorizador: 'sin-elegir' }],
    [{ cantidad: 0 }, { cantidad: 'no-es-entero-positivo' }],
  ])('con %o no llama al servidor', async (cambio, errores) => {
    const repositorio = repositorioDePrueba()

    const intento = crearRegistrarExcepcion({ repositorio })({ ...DATOS_ROSA, ...cambio })

    await expect(intento).rejects.toBeInstanceOf(ExcepcionInvalida)
    await expect(intento).rejects.toMatchObject({ errores })
    expect(repositorio.registrar).not.toHaveBeenCalled()
  })

  it('deja pasar el aviso de que el turno ya tenía una excepción', async () => {
    const yaTenia = new TurnoConExcepcion()
    const repositorio = repositorioDePrueba({ registrar: vi.fn().mockRejectedValue(yaTenia) })

    await expect(crearRegistrarExcepcion({ repositorio })(DATOS_ROSA)).rejects.toBe(yaTenia)
  })
})
