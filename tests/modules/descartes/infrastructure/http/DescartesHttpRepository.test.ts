import { http, HttpResponse, type JsonBodyType } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import type { CriteriosDescartes } from '@/modules/descartes/application/ports/DescartesRepository.ts'
import {
  esExistenciaInsuficiente,
  ExistenciaInsuficiente,
} from '@/modules/descartes/domain/ExistenciaInsuficiente.ts'
import { FILTRO_INICIAL } from '@/modules/descartes/domain/filtroDescartes.ts'
import { DescartesHttpRepository } from '@/modules/descartes/infrastructure/http/DescartesHttpRepository.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'
import { DATOS_POLLO, DESCARTE_POLLO, LUCIA } from '../../datosDePrueba.ts'

const DTO_DESCARTE = {
  id: 'des-pollo',
  lote: {
    id: 'lot-pollo',
    codigoLote: 'LOT-0042',
    nombreInsumo: 'Pechuga de pollo',
    unidadMedida: 'KG',
  },
  cantidad: '4.25',
  motivo: 'FALLO_CADENA_FRIO',
  evaluadoPor: 'Don Jairo, cocinero',
  autorizadoPorUsuario: LUCIA,
  registradoPorUsuario: { id: 'usu-marta', nombreCompleto: 'Marta Gómez' },
  fechaHora: '2026-11-30T15:10:00.000Z',
}

const CRITERIOS: CriteriosDescartes = { ...FILTRO_INICIAL, porPagina: 10 }

const repositorio = new DescartesHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

function responder(respuesta: JsonBodyType, estado = 200) {
  const recibida: { metodo?: string; url?: URL; cuerpo?: unknown } = {}
  servidor.use(
    http.all('*/api/descartes*', async ({ request }) => {
      recibida.metodo = request.method
      recibida.url = new URL(request.url)
      const cuerpo = await request.text()
      recibida.cuerpo = cuerpo === '' ? undefined : JSON.parse(cuerpo)
      return HttpResponse.json(respuesta, { status: estado })
    }),
  )
  return recibida
}

function pagina(descartes: JsonBodyType[]) {
  return { data: descartes, total: 21, page: 3, limit: 10, totalPages: 3 }
}

function parametros(url: URL | undefined) {
  return Object.fromEntries(url?.searchParams ?? [])
}

describe('DescartesHttpRepository.consultar', () => {
  it('envía GET /descartes y convierte la página', async () => {
    const recibida = responder(pagina([DTO_DESCARTE]))

    const resultado = await repositorio.consultar(CRITERIOS)

    expect(recibida.metodo).toBe('GET')
    expect(recibida.url?.pathname).toBe('/api/descartes')
    expect(resultado).toEqual({
      descartes: [DESCARTE_POLLO],
      total: 21,
      pagina: 3,
      totalPaginas: 3,
    })
  })

  it('acepta la cantidad que ya llega como número', async () => {
    responder(pagina([{ ...DTO_DESCARTE, cantidad: 4.25 }]))

    const { descartes } = await repositorio.consultar(CRITERIOS)

    expect(descartes[0]?.cantidad).toBe(4.25)
  })

  it('deja en nulo «Evaluado por» cuando no llega', async () => {
    const { evaluadoPor: _evaluadoPor, ...sinEvaluador } = DTO_DESCARTE
    responder(pagina([sinEvaluador]))

    const { descartes } = await repositorio.consultar(CRITERIOS)

    expect(descartes[0]?.evaluadoPor).toBeNull()
  })

  it.each([
    ['una cantidad que no es un número', { cantidad: 'mucho' }],
    ['un motivo desconocido', { motivo: 'OTRO' }],
    ['una hora que no es ISO', { fechaHora: '30/11/2026' }],
    ['sin quien autorizó', { autorizadoPorUsuario: null }],
  ])('rechaza la respuesta con %s', async (_caso, cambio) => {
    responder(pagina([{ ...DTO_DESCARTE, ...cambio }]))

    const error = await repositorio.consultar(CRITERIOS).catch((capturado: unknown) => capturado)

    expect(esErrorApi(error) && error.tipo).toBe('respuesta-invalida')
  })

  it('sin filtros solo envía la página y el tamaño', async () => {
    const recibida = responder(pagina([]))

    await repositorio.consultar({ ...CRITERIOS, pagina: 2 })

    expect(parametros(recibida.url)).toEqual({ page: '2', limit: '10' })
  })

  it('envía el motivo y el rango de fechas elegidos', async () => {
    const recibida = responder(pagina([]))

    await repositorio.consultar({
      ...CRITERIOS,
      motivo: 'ROTURA_EMPAQUE',
      desde: '2026-11-01',
      hasta: '2026-11-30',
    })

    expect(parametros(recibida.url)).toEqual({
      page: '1',
      limit: '10',
      motivo: 'ROTURA_EMPAQUE',
      desde: '2026-11-01',
      hasta: '2026-11-30',
    })
  })

  it('una cancelación detiene la consulta', async () => {
    responder(pagina([]))
    const controlador = new AbortController()
    controlador.abort()

    await expect(repositorio.consultar(CRITERIOS, controlador.signal)).rejects.toThrow()
  })
})

describe('DescartesHttpRepository.registrar', () => {
  it('envía POST /descartes con los nombres del backend y devuelve el descarte', async () => {
    const recibida = responder(DTO_DESCARTE, 201)

    const descarte = await repositorio.registrar(DATOS_POLLO)

    expect(recibida.metodo).toBe('POST')
    expect(recibida.url?.pathname).toBe('/api/descartes')
    expect(recibida.cuerpo).toEqual({
      loteId: 'lot-pollo',
      cantidad: 4.25,
      motivo: 'FALLO_CADENA_FRIO',
      evaluadoPor: 'Don Jairo, cocinero',
      autorizadoPorUsuarioId: 'usu-lucia',
    })
    expect(descarte).toEqual(DESCARTE_POLLO)
  })

  it('no envía «Evaluado por» cuando está vacío', async () => {
    const recibida = responder(DTO_DESCARTE, 201)

    await repositorio.registrar({ ...DATOS_POLLO, evaluadoPor: null })

    expect(recibida.cuerpo).not.toHaveProperty('evaluadoPor')
  })

  it('un 409 se convierte en ExistenciaInsuficiente', async () => {
    responder({ statusCode: 409, message: 'Existencia insuficiente', error: 'Conflict' }, 409)

    const error = await repositorio.registrar(DATOS_POLLO).catch((capturado: unknown) => capturado)

    expect(error).toBeInstanceOf(ExistenciaInsuficiente)
    expect(esExistenciaInsuficiente(error)).toBe(true)
    expect(esErrorApi((error as Error).cause)).toBe(true)
  })

  it('otros errores llegan sin cambiar', async () => {
    responder({ statusCode: 400, message: ['La cantidad debe ser positiva'] }, 400)

    const error = await repositorio.registrar(DATOS_POLLO).catch((capturado: unknown) => capturado)

    expect(esExistenciaInsuficiente(error)).toBe(false)
    expect(esErrorApi(error) && error.tipo).toBe('validacion')
  })
})
