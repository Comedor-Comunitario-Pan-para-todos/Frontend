import { describe, expect, it, vi } from 'vitest'
import { crearConsultarRetencion } from '@/modules/retencion/application/consultarRetencion.ts'
import type { RetencionRepository } from '@/modules/retencion/application/ports/RetencionRepository.ts'
import { CAMBIO, POLITICA, REVISION_DEL_27, REVISION_DEL_28 } from '../datosDePrueba.ts'

function repositorioQueConsulta(consultar: RetencionRepository['consultar']): RetencionRepository {
  return { consultar, guardarPlazos: vi.fn() }
}

describe('consultarRetencion', () => {
  it('devuelve la política y el historial con lo último de primero', async () => {
    const repositorio = repositorioQueConsulta(
      vi.fn().mockResolvedValue({
        politica: POLITICA,
        historial: [REVISION_DEL_27, CAMBIO, REVISION_DEL_28],
      }),
    )

    await expect(crearConsultarRetencion({ repositorio })()).resolves.toEqual({
      politica: POLITICA,
      historial: [REVISION_DEL_28, REVISION_DEL_27, CAMBIO],
    })
  })

  it('antes de definir los plazos no hay política ni historial', async () => {
    const repositorio = repositorioQueConsulta(
      vi.fn().mockResolvedValue({ politica: null, historial: [] }),
    )

    await expect(crearConsultarRetencion({ repositorio })()).resolves.toEqual({
      politica: null,
      historial: [],
    })
  })

  it('deja pasar el fallo del servidor', async () => {
    const repositorio = repositorioQueConsulta(vi.fn().mockRejectedValue(new Error('caído')))

    await expect(crearConsultarRetencion({ repositorio })()).rejects.toThrow('caído')
  })
})
