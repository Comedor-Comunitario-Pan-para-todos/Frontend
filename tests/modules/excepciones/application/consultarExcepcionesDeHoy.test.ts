import { describe, expect, it, vi } from 'vitest'
import { crearConsultarExcepcionesDeHoy } from '@/modules/excepciones/application/consultarExcepcionesDeHoy.ts'
import { EXCEPCION_CARLOS, EXCEPCION_ROSA } from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

describe('consultarExcepcionesDeHoy', () => {
  it('devuelve las de hoy con la última registrada de primero', async () => {
    const repositorio = repositorioDePrueba({
      consultarDeHoy: vi.fn().mockResolvedValue([EXCEPCION_CARLOS, EXCEPCION_ROSA]),
    })

    const excepciones = await crearConsultarExcepcionesDeHoy({ repositorio })()

    expect(excepciones).toEqual([EXCEPCION_ROSA, EXCEPCION_CARLOS])
  })
})
