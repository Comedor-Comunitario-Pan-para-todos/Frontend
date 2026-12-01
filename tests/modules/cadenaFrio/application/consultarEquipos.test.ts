import { describe, expect, it, vi } from 'vitest'
import { crearConsultarEquipos } from '@/modules/cadenaFrio/application/consultarEquipos.ts'
import { CONGELADOR, NEVERA_COCINA, NEVERA_VIEJA } from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

describe('consultarEquipos', () => {
  it('pone primero los activos y ordena cada grupo por nombre', async () => {
    const repositorio = repositorioDePrueba({
      listarEquipos: vi.fn().mockResolvedValue([NEVERA_VIEJA, NEVERA_COCINA, CONGELADOR]),
    })

    await expect(crearConsultarEquipos({ repositorio })()).resolves.toEqual([
      CONGELADOR,
      NEVERA_COCINA,
      NEVERA_VIEJA,
    ])
  })

  it('pasa la señal de cancelación al repositorio', async () => {
    const repositorio = repositorioDePrueba({ listarEquipos: vi.fn().mockResolvedValue([]) })
    const senal = new AbortController().signal

    await crearConsultarEquipos({ repositorio })(senal)

    expect(repositorio.listarEquipos).toHaveBeenCalledWith(senal)
  })
})
