import { describe, expect, it, vi } from 'vitest'
import { crearPublicarConvocatoria } from '@/modules/convocatorias/application/publicarConvocatoria.ts'
import { ConvocatoriaInvalida } from '@/modules/convocatorias/domain/ConvocatoriaInvalida.ts'
import { ConvocatoriaRepetida } from '@/modules/convocatorias/domain/ConvocatoriaRepetida.ts'
import { CONVOCATORIA_SABADO, DATOS_SABADO, HOY } from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

const hoy = () => HOY

describe('publicarConvocatoria', () => {
  it('publica y devuelve la convocatoria guardada', async () => {
    const repositorio = repositorioDePrueba({
      publicar: vi.fn().mockResolvedValue(CONVOCATORIA_SABADO),
    })

    await expect(crearPublicarConvocatoria({ repositorio, hoy })(DATOS_SABADO)).resolves.toBe(
      CONVOCATORIA_SABADO,
    )
    expect(repositorio.publicar).toHaveBeenCalledWith(DATOS_SABADO)
  })

  it.each([
    [{ fecha: '2026-11-30' }, { fecha: 'pasada' }],
    [{ horaFin: '07:00' }, { horaFin: 'no-posterior-al-inicio' }],
    [{ cupos: 0 }, { cupos: 'no-es-entero-positivo' }],
  ])('con %o no llama al servidor', async (cambio, errores) => {
    const repositorio = repositorioDePrueba()

    const intento = crearPublicarConvocatoria({ repositorio, hoy })({ ...DATOS_SABADO, ...cambio })

    await expect(intento).rejects.toBeInstanceOf(ConvocatoriaInvalida)
    await expect(intento).rejects.toMatchObject({ errores })
    expect(repositorio.publicar).not.toHaveBeenCalled()
  })

  it('deja pasar el aviso de que ya había una para esa fecha y franja', async () => {
    const repetida = new ConvocatoriaRepetida()
    const repositorio = repositorioDePrueba({ publicar: vi.fn().mockRejectedValue(repetida) })

    await expect(crearPublicarConvocatoria({ repositorio, hoy })(DATOS_SABADO)).rejects.toBe(
      repetida,
    )
  })
})
