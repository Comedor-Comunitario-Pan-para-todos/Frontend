import { describe, expect, it, vi } from 'vitest'
import { crearConsultarAutorizadores } from '@/modules/excepciones/application/consultarAutorizadores.ts'
import { LUCIA } from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

const ANGELA = { id: 'usu-angela', nombreCompleto: 'Ángela Toro' }
const BEATRIZ = { id: 'usu-beatriz', nombreCompleto: 'Beatriz Gil' }

describe('consultarAutorizadores', () => {
  it('las ordena por nombre, con las tildes en su lugar', async () => {
    const respuesta = [LUCIA, BEATRIZ, ANGELA]
    const repositorio = repositorioDePrueba({
      consultarAutorizadores: vi.fn().mockResolvedValue(respuesta),
    })

    const autorizadores = await crearConsultarAutorizadores({ repositorio })()

    expect(autorizadores).toEqual([ANGELA, BEATRIZ, LUCIA])
    expect(respuesta[0]).toBe(LUCIA)
  })
})
