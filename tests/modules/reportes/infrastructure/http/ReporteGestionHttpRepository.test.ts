import { http, HttpResponse, type JsonBodyType } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { ReporteGestionHttpRepository } from '@/modules/reportes/infrastructure/http/ReporteGestionHttpRepository.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'

const DTO_REPORTE = {
  periodo: '2026-11',
  turnosEmitidos: 5,
  turnosAtendidos: 4,
  diasAtencion: 2,
  descartesRegistrados: 3,
  actasAutorizadas: 1,
  asistenciaDiaria: [
    { fecha: '2026-11-27', turnosEmitidos: 2, turnosAtendidos: 2 },
    { fecha: '2026-11-28', turnosEmitidos: 3, turnosAtendidos: 2 },
  ],
  descartesPorUnidad: [
    { unidadMedida: 'KG', cantidad: 7.5 },
    { unidadMedida: 'UNIDAD', cantidad: 2 },
  ],
  fotos: [],
}

const repositorio = new ReporteGestionHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

function responder(respuesta: JsonBodyType, estado = 200) {
  const recibida: { metodo?: string; url?: URL } = {}
  servidor.use(
    http.all('*/api/reportes/gestion*', ({ request }) => {
      recibida.metodo = request.method
      recibida.url = new URL(request.url)
      return HttpResponse.json(respuesta, { status: estado })
    }),
  )
  return recibida
}

async function errorAlConsultar() {
  return repositorio.consultar('2026-11').catch((capturado: unknown) => capturado)
}

describe('ReporteGestionHttpRepository', () => {
  it('pide el reporte del mes y lo convierte', async () => {
    const recibida = responder(DTO_REPORTE)

    const reporte = await repositorio.consultar('2026-11')

    expect(recibida.metodo).toBe('GET')
    expect(recibida.url?.pathname).toBe('/api/reportes/gestion')
    expect(Object.fromEntries(recibida.url?.searchParams ?? [])).toEqual({ periodo: '2026-11' })
    expect(reporte).toEqual({
      periodo: '2026-11',
      turnosEmitidos: 5,
      turnosAtendidos: 4,
      diasAtencion: 2,
      descartesRegistrados: 3,
      actasAutorizadas: 1,
      asistenciaDiaria: [
        { fecha: '2026-11-27', turnosEmitidos: 2, turnosAtendidos: 2 },
        { fecha: '2026-11-28', turnosEmitidos: 3, turnosAtendidos: 2 },
      ],
      descartesPorUnidad: [
        { unidad: 'KG', cantidad: 7.5 },
        { unidad: 'UNIDAD', cantidad: 2 },
      ],
    })
  })

  it('acepta la cantidad descartada que llega como texto', async () => {
    responder({ ...DTO_REPORTE, descartesPorUnidad: [{ unidadMedida: 'L', cantidad: '6.00' }] })

    const { descartesPorUnidad } = await repositorio.consultar('2026-11')

    expect(descartesPorUnidad).toEqual([{ unidad: 'L', cantidad: 6 }])
  })

  it.each([
    ['un conteo con decimales', { turnosEmitidos: 2.5 }],
    ['un conteo negativo', { diasAtencion: -1 }],
    [
      'una fecha que no existe',
      { asistenciaDiaria: [{ ...DTO_REPORTE.asistenciaDiaria[0], fecha: '2026-02-30' }] },
    ],
    ['una unidad desconocida', { descartesPorUnidad: [{ unidadMedida: 'LIBRA', cantidad: 1 }] }],
    [
      'una cantidad que no es un número',
      { descartesPorUnidad: [{ unidadMedida: 'KG', cantidad: 'mucho' }] },
    ],
    ['sin la asistencia diaria', { asistenciaDiaria: undefined }],
  ])('rechaza la respuesta con %s', async (_caso, cambio) => {
    responder({ ...DTO_REPORTE, ...cambio })

    const error = await errorAlConsultar()

    expect(esErrorApi(error) && error.tipo).toBe('respuesta-invalida')
  })

  it('un 403 llega como acceso denegado', async () => {
    responder({ statusCode: 403, message: 'Forbidden resource' }, 403)

    const error = await errorAlConsultar()

    expect(esErrorApi(error) && error.tipo).toBe('sin-permiso')
  })

  it('una cancelación detiene la consulta', async () => {
    responder(DTO_REPORTE)
    const controlador = new AbortController()
    controlador.abort()

    await expect(repositorio.consultar('2026-11', controlador.signal)).rejects.toThrow()
  })
})
