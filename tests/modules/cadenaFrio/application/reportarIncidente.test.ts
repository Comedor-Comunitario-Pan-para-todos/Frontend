import { describe, expect, it, vi } from 'vitest'
import { crearReportarIncidente } from '@/modules/cadenaFrio/application/reportarIncidente.ts'
import { IncidenteInvalido } from '@/modules/cadenaFrio/domain/IncidenteInvalido.ts'
import { INCIDENTE_NEVERA, REPORTE_NEVERA } from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

describe('reportarIncidente', () => {
  it('envía el reporte limpio y devuelve el que guardó el servidor', async () => {
    const repositorio = repositorioDePrueba({
      registrar: vi.fn().mockResolvedValue(INCIDENTE_NEVERA),
    })

    const resultado = await crearReportarIncidente({ repositorio })({
      ...REPORTE_NEVERA,
      insumosAfectados: [' Leche   entera', 'leche entera', 'Queso campesino '],
      accionCorrectiva: ' Se pasó todo al congelador. ',
    })

    expect(resultado).toBe(INCIDENTE_NEVERA)
    expect(repositorio.registrar).toHaveBeenCalledWith(REPORTE_NEVERA)
  })

  it.each([
    [{ idEquipo: '' }, { equipo: 'sin-elegir' }],
    [{ temperatura: 99 }, { temperatura: 'fuera-de-rango' }],
    [{ accionCorrectiva: '   ' }, { accionCorrectiva: 'vacia' }],
  ])('con %o no llama al servidor', async (cambio, errores) => {
    const repositorio = repositorioDePrueba()

    const intento = crearReportarIncidente({ repositorio })({ ...REPORTE_NEVERA, ...cambio })

    await expect(intento).rejects.toBeInstanceOf(IncidenteInvalido)
    await expect(intento).rejects.toMatchObject({ errores })
    expect(repositorio.registrar).not.toHaveBeenCalled()
  })

  it('deja pasar los errores del servidor', async () => {
    const falla = new Error('sin conexión')
    const repositorio = repositorioDePrueba({ registrar: vi.fn().mockRejectedValue(falla) })

    await expect(crearReportarIncidente({ repositorio })(REPORTE_NEVERA)).rejects.toBe(falla)
  })
})
