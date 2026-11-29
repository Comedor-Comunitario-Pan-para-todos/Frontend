import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { RetencionHttpRepository } from '@/modules/retencion/infrastructure/http/RetencionHttpRepository.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'
import { CAMBIO, POLITICA, REVISION_DEL_28 } from '../../datosDePrueba.ts'

const repositorio = new RetencionHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

// Las respuestas como las manda hoy el backend: con los ids, sin los nombres.
const POLITICA_DTO = {
  diasBasicos: 730,
  diasSensibles: 365,
  actualizadaPorId: 'usuario-1',
  actualizadaEn: POLITICA.actualizadaEn,
}

const CAMBIO_DTO = {
  id: CAMBIO.id,
  evento: 'CAMBIO_POLITICA',
  operadorId: 'usuario-1',
  registradoEn: CAMBIO.registradoEn,
  anterior: null,
  vigente: CAMBIO.vigente,
  basicosPendientes: null,
  sensiblesPendientes: null,
}

const REVISION_DTO = {
  id: REVISION_DEL_28.id,
  evento: 'VERIFICACION',
  operadorId: null,
  registradoEn: REVISION_DEL_28.registradoEn,
  anterior: null,
  vigente: CAMBIO.vigente,
  basicosPendientes: 6,
  sensiblesPendientes: 11,
}

function responderConsulta(cuerpo: unknown) {
  servidor.use(http.get('*/api/retencion', () => HttpResponse.json(cuerpo as object)))
}

describe('RetencionHttpRepository', () => {
  describe('consultar', () => {
    it('entrega la política y el historial con los nombres que manda el servidor', async () => {
      responderConsulta({
        politica: { ...POLITICA_DTO, actualizadaPorNombre: 'Lucía Rivera' },
        historial: [
          { ...REVISION_DTO, operadorNombre: null },
          { ...CAMBIO_DTO, operadorNombre: 'Lucía Rivera' },
        ],
      })

      await expect(repositorio.consultar()).resolves.toEqual({
        politica: POLITICA,
        historial: [REVISION_DEL_28, CAMBIO],
      })
    })

    it('funciona aunque el servidor todavía no mande los nombres', async () => {
      responderConsulta({ politica: POLITICA_DTO, historial: [CAMBIO_DTO] })

      await expect(repositorio.consultar()).resolves.toEqual({
        politica: { ...POLITICA, actualizadaPor: null },
        historial: [{ ...CAMBIO, operador: null }],
      })
    })

    it('lee los plazos anteriores de un cambio', async () => {
      const anterior = { diasBasicos: 1095, diasSensibles: 365 }
      responderConsulta({ politica: POLITICA_DTO, historial: [{ ...CAMBIO_DTO, anterior }] })

      await expect(repositorio.consultar()).resolves.toMatchObject({ historial: [{ anterior }] })
    })

    it('antes de definir los plazos no hay política', async () => {
      responderConsulta({ politica: null, historial: [] })

      await expect(repositorio.consultar()).resolves.toEqual({ politica: null, historial: [] })
    })

    it.each([
      ['un cambio sin plazos', { ...CAMBIO_DTO, vigente: null }],
      ['una revisión sin conteos', { ...REVISION_DTO, basicosPendientes: null }],
      ['un evento desconocido', { ...CAMBIO_DTO, evento: 'OTRO' }],
    ])('rechaza %s', async (_caso, evento) => {
      responderConsulta({ politica: POLITICA_DTO, historial: [evento] })

      await expect(repositorio.consultar()).rejects.toMatchObject({ tipo: 'respuesta-invalida' })
    })
  })

  describe('guardarPlazos', () => {
    it('envía PUT /retencion solo con los dos plazos y entrega la política guardada', async () => {
      let cuerpo: unknown
      servidor.use(
        http.put('*/api/retencion', async ({ request }) => {
          cuerpo = await request.json()
          return HttpResponse.json({ ...POLITICA_DTO, actualizadaPorNombre: 'Lucía Rivera' })
        }),
      )

      // Trae de más la fecha y el autor: no deben viajar.
      await expect(repositorio.guardarPlazos(POLITICA)).resolves.toEqual(POLITICA)
      expect(cuerpo).toEqual({ diasBasicos: 730, diasSensibles: 365 })
    })

    it('entrega el rechazo del servidor con su mensaje', async () => {
      servidor.use(
        http.put('*/api/retencion', () =>
          HttpResponse.json(
            { statusCode: 400, message: ['diasBasicos must not be less than 1'] },
            { status: 400 },
          ),
        ),
      )

      await expect(
        repositorio.guardarPlazos({ diasBasicos: 0, diasSensibles: 365 }),
      ).rejects.toMatchObject({
        estado: 400,
        mensajesServidor: ['diasBasicos must not be less than 1'],
      })
    })
  })
})
