import { http, HttpResponse, type JsonBodyType } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { BalanceDonacionesHttpRepository } from '@/modules/reportes/infrastructure/http/BalanceDonacionesHttpRepository.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'

const DTO_BALANCE = {
  periodo: '2026-11',
  alcance: 'GLOBAL',
  totalDonacionesRecibidas: 14,
  pesoTotalRecibidoKg: 865.5,
  totalMovimientosUso: 46,
  totalDescartesRegistrados: 7,
  resumenPorUnidad: [
    { unidadMedida: 'KG', recibido: 840.5, usado: 612, descartado: 18.5 },
    { unidadMedida: 'UNIDAD', recibido: 360, usado: 300, descartado: 12 },
  ],
}

const repositorio = new BalanceDonacionesHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

function responder(respuesta: JsonBodyType, estado = 200) {
  const recibida: { metodo?: string; url?: URL } = {}
  servidor.use(
    http.all('*/api/reportes/trazabilidad*', ({ request }) => {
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

describe('BalanceDonacionesHttpRepository', () => {
  it('pide el balance del mes y lo convierte', async () => {
    const recibida = responder(DTO_BALANCE)

    const balance = await repositorio.consultar('2026-11')

    expect(recibida.metodo).toBe('GET')
    expect(recibida.url?.pathname).toBe('/api/reportes/trazabilidad')
    expect(Object.fromEntries(recibida.url?.searchParams ?? [])).toEqual({ periodo: '2026-11' })
    expect(balance).toEqual({
      periodo: '2026-11',
      alcance: 'COMEDOR',
      donacionesRecibidas: 14,
      kilosRecibidos: 865.5,
      usosRegistrados: 46,
      descartesRegistrados: 7,
      porUnidad: [
        { unidad: 'KG', recibido: 840.5, usado: 612, descartado: 18.5 },
        { unidad: 'UNIDAD', recibido: 360, usado: 300, descartado: 12 },
      ],
    })
  })

  it('reconoce el balance propio del Donante', async () => {
    responder({ ...DTO_BALANCE, alcance: 'PROPIO_DONANTE' })

    const { alcance } = await repositorio.consultar('2026-11')

    expect(alcance).toBe('DONANTE')
  })

  it('acepta las cantidades que llegan como texto', async () => {
    responder({
      ...DTO_BALANCE,
      pesoTotalRecibidoKg: '120.000',
      resumenPorUnidad: [{ unidadMedida: 'L', recibido: '6.00', usado: '2.5', descartado: '0' }],
    })

    const balance = await repositorio.consultar('2026-11')

    expect(balance.kilosRecibidos).toBe(120)
    expect(balance.porUnidad).toEqual([{ unidad: 'L', recibido: 6, usado: 2.5, descartado: 0 }])
  })

  it('deja por fuera una unidad que no conoce', async () => {
    responder({
      ...DTO_BALANCE,
      resumenPorUnidad: [
        { unidadMedida: 'LIBRA', recibido: 3, usado: 0, descartado: 0 },
        { unidadMedida: 'KG', recibido: 1, usado: 0, descartado: 0 },
      ],
    })

    const { porUnidad } = await repositorio.consultar('2026-11')

    expect(porUnidad.map(({ unidad }) => unidad)).toEqual(['KG'])
  })

  it.each([
    ['un alcance desconocido', { alcance: 'OTRO' }],
    ['un conteo con decimales', { totalMovimientosUso: 2.5 }],
    ['un conteo negativo', { totalDonacionesRecibidas: -1 }],
    [
      'una cantidad que no es un número',
      { resumenPorUnidad: [{ unidadMedida: 'KG', recibido: 'mucho', usado: 0, descartado: 0 }] },
    ],
    ['sin el resumen por unidad', { resumenPorUnidad: undefined }],
  ])('rechaza la respuesta con %s', async (_caso, cambio) => {
    responder({ ...DTO_BALANCE, ...cambio })

    const error = await errorAlConsultar()

    expect(esErrorApi(error) && error.tipo).toBe('respuesta-invalida')
  })

  it('un 403 llega como acceso denegado', async () => {
    responder({ statusCode: 403, message: 'Forbidden resource' }, 403)

    const error = await errorAlConsultar()

    expect(esErrorApi(error) && error.tipo).toBe('sin-permiso')
  })
})
