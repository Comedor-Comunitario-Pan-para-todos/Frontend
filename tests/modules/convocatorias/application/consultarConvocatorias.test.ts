import { describe, expect, it, vi } from 'vitest'
import { crearConsultarConvocatorias } from '@/modules/convocatorias/application/consultarConvocatorias.ts'
import { crearConsultarConvocatoriasDelVoluntario } from '@/modules/convocatorias/application/consultarConvocatoriasDelVoluntario.ts'
import {
  CONVOCATORIA_HOY,
  CONVOCATORIA_SABADO,
  DISPONIBILIDAD_CARLOS,
  HOY,
} from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

const hoy = () => HOY
const AYER = { ...CONVOCATORIA_HOY, id: 'con-ayer', fecha: '2026-11-30' }
const PUBLICADAS = [CONVOCATORIA_SABADO, AYER, CONVOCATORIA_HOY]

describe('consultarConvocatorias', () => {
  it('pide desde hoy y devuelve la más próxima primero', async () => {
    const repositorio = repositorioDePrueba({
      consultarDesde: vi.fn().mockResolvedValue(PUBLICADAS),
    })

    const convocatorias = await crearConsultarConvocatorias({ repositorio, hoy })()

    expect(convocatorias).toEqual([CONVOCATORIA_HOY, CONVOCATORIA_SABADO])
    expect(repositorio.consultarDesde).toHaveBeenCalledWith(HOY)
  })
})

describe('consultarConvocatoriasDelVoluntario', () => {
  it('une las convocatorias con lo que respondió el voluntario', async () => {
    const repositorio = repositorioDePrueba({
      consultarDesde: vi.fn().mockResolvedValue(PUBLICADAS),
      consultarMisRespuestas: vi.fn().mockResolvedValue([DISPONIBILIDAD_CARLOS]),
    })

    await expect(crearConsultarConvocatoriasDelVoluntario({ repositorio, hoy })()).resolves.toEqual(
      {
        convocatorias: [CONVOCATORIA_HOY, CONVOCATORIA_SABADO],
        misRespuestas: [DISPONIBILIDAD_CARLOS],
      },
    )
  })

  it('falla si no se sabe qué ha respondido: no se muestra un cupo como libre sin saberlo', async () => {
    const fallo = new Error('sin red')
    const repositorio = repositorioDePrueba({
      consultarDesde: vi.fn().mockResolvedValue(PUBLICADAS),
      consultarMisRespuestas: vi.fn().mockRejectedValue(fallo),
    })

    await expect(crearConsultarConvocatoriasDelVoluntario({ repositorio, hoy })()).rejects.toBe(
      fallo,
    )
  })
})
