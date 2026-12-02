import { http, HttpResponse, type JsonBodyType } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import type { CriteriosInventario } from '@/modules/inventario/application/ports/InventarioRepository.ts'
import { CodigoDeLoteEnUso } from '@/modules/inventario/domain/CodigoDeLoteEnUso.ts'
import { FILTRO_INICIAL } from '@/modules/inventario/domain/filtroInventario.ts'
import { InventarioHttpRepository } from '@/modules/inventario/infrastructure/http/InventarioHttpRepository.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'
import { LOTE, NUEVO_LOTE } from '../../datosDePrueba.ts'

// Como lo devuelve el backend: cantidades `decimal` en texto y fechas con hora.
const DTO_LOTE = {
  id: 'lote-1',
  codigoLote: 'LOT-2026-ARR-001',
  nombreInsumo: 'Arroz Diana',
  categoria: 'Granos y cereales',
  cantidadInicial: '50.000',
  cantidadActual: '50.000',
  unidadMedida: 'KG',
  fechaRecepcion: '2026-11-28T00:00:00.000Z',
  fechaVencimiento: '2027-05-30T00:00:00.000Z',
  estado: 'DISPONIBLE',
  donacionOrigenId: null,
  nombreDonante: 'Supermercado La Esquina',
  observaciones: null,
  registradoPorId: 'mock-1',
  createdAt: '2026-11-28T15:10:00.000Z',
  updatedAt: '2026-11-28T15:10:00.000Z',
}

const CRITERIOS: CriteriosInventario = { ...FILTRO_INICIAL, porPagina: 10 }

const repositorio = new InventarioHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

function responder(respuesta: JsonBodyType, estado = 200) {
  const recibida: { metodo?: string; url?: URL; cuerpo?: unknown } = {}
  servidor.use(
    http.all('*/api/inventario/lotes*', async ({ request }) => {
      recibida.metodo = request.method
      recibida.url = new URL(request.url)
      const cuerpo = await request.text()
      recibida.cuerpo = cuerpo === '' ? undefined : JSON.parse(cuerpo)
      return HttpResponse.json(respuesta, { status: estado })
    }),
  )
  return recibida
}

function pagina(lotes: JsonBodyType[]) {
  return { data: lotes, total: 21, page: 3, limit: 10, totalPages: 3 }
}

function parametros(url: URL | undefined) {
  return Object.fromEntries(url?.searchParams ?? [])
}

describe('InventarioHttpRepository.consultar', () => {
  it('envía GET /inventario/lotes y convierte la página', async () => {
    const recibida = responder(pagina([DTO_LOTE]))

    const resultado = await repositorio.consultar(CRITERIOS)

    expect(recibida.metodo).toBe('GET')
    expect(recibida.url?.pathname).toBe('/api/inventario/lotes')
    expect(resultado).toEqual({ lotes: [LOTE], total: 21, pagina: 3, totalPaginas: 3 })
  })

  it('acepta cantidades que ya llegan como número', async () => {
    responder(pagina([{ ...DTO_LOTE, cantidadInicial: 12.5, cantidadActual: 0 }]))

    const { lotes } = await repositorio.consultar(CRITERIOS)

    expect(lotes[0]).toMatchObject({ cantidadInicial: 12.5, cantidadActual: 0 })
  })

  it('acepta fechas que llegan sin hora', async () => {
    responder(pagina([{ ...DTO_LOTE, fechaVencimiento: '2027-05-30' }]))

    const { lotes } = await repositorio.consultar(CRITERIOS)

    expect(lotes[0]?.fechaVencimiento).toBe('2027-05-30')
  })

  it('deja en nulo el donante y las observaciones que no llegan', async () => {
    const { nombreDonante: _donante, observaciones: _observaciones, ...sinOpcionales } = DTO_LOTE
    responder(pagina([sinOpcionales]))

    const { lotes } = await repositorio.consultar(CRITERIOS)

    expect(lotes[0]).toMatchObject({ donante: null, observaciones: null })
  })

  it.each([
    ['una cantidad que no es un número', { cantidadActual: 'mucho' }],
    ['una cantidad vacía', { cantidadActual: '' }],
    ['una fecha que no existe', { fechaVencimiento: '2027-02-30T00:00:00.000Z' }],
    ['una unidad desconocida', { unidadMedida: 'BULTO' }],
    ['un estado desconocido', { estado: 'EN_ALERTA_FEFO' }],
  ])('rechaza la respuesta con %s', async (_caso, cambio) => {
    responder(pagina([{ ...DTO_LOTE, ...cambio }]))

    const error = await repositorio.consultar(CRITERIOS).catch((capturado: unknown) => capturado)

    expect(esErrorApi(error) && error.tipo).toBe('respuesta-invalida')
  })

  it('lee el lote que el servidor bloqueó por vencido (RF-09)', async () => {
    responder(pagina([{ ...DTO_LOTE, estado: 'BLOQUEADO' }]))

    const { lotes } = await repositorio.consultar(CRITERIOS)

    expect(lotes[0]?.estado).toBe('BLOQUEADO')
  })

  it('sin filtros solo envía la página y el tamaño', async () => {
    const recibida = responder(pagina([]))

    await repositorio.consultar({ ...CRITERIOS, pagina: 2 })

    expect(parametros(recibida.url)).toEqual({ page: '2', limit: '10' })
  })

  it('envía la búsqueda como nombreInsumo y el estado elegido', async () => {
    const recibida = responder(pagina([]))

    await repositorio.consultar({ ...CRITERIOS, busqueda: 'arroz', estado: 'VENCIDO' })

    expect(parametros(recibida.url)).toMatchObject({ nombreInsumo: 'arroz', estado: 'VENCIDO' })
  })

  it('pide los próximos a vencer dentro de los días de alerta', async () => {
    const recibida = responder(pagina([]))

    await repositorio.consultar({ ...CRITERIOS, soloProximosAVencer: true })

    expect(parametros(recibida.url)).toMatchObject({ proximoAVencerDias: '15' })
  })

  it('una cancelación detiene la consulta', async () => {
    responder(pagina([]))
    const controlador = new AbortController()
    controlador.abort()

    await expect(repositorio.consultar(CRITERIOS, controlador.signal)).rejects.toThrow()
  })
})

describe('InventarioHttpRepository.registrar', () => {
  it('envía POST /inventario/lotes con los nombres del backend y devuelve el lote', async () => {
    const recibida = responder(DTO_LOTE, 201)

    const lote = await repositorio.registrar(NUEVO_LOTE)

    expect(recibida.metodo).toBe('POST')
    expect(recibida.url?.pathname).toBe('/api/inventario/lotes')
    expect(recibida.cuerpo).toEqual({
      nombreInsumo: 'Arroz Diana',
      categoria: 'Granos y cereales',
      cantidadInicial: 50,
      unidadMedida: 'KG',
      fechaRecepcion: '2026-11-28',
      fechaVencimiento: '2027-05-30',
      nombreDonante: 'Supermercado La Esquina',
    })
    expect(lote).toEqual(LOTE)
  })

  it('envía el código y las observaciones cuando se escriben', async () => {
    const recibida = responder(DTO_LOTE, 201)

    await repositorio.registrar({ ...NUEVO_LOTE, codigo: 'LOT-01', observaciones: 'Sellado' })

    expect(recibida.cuerpo).toMatchObject({ codigoLote: 'LOT-01', observaciones: 'Sellado' })
  })

  it('un 409 se convierte en CodigoDeLoteEnUso', async () => {
    responder(
      {
        statusCode: 409,
        message: 'Ya existe un lote registrado con el código "LOT-01"',
        error: 'Conflict',
      },
      409,
    )

    await expect(repositorio.registrar(NUEVO_LOTE)).rejects.toBeInstanceOf(CodigoDeLoteEnUso)
  })

  it('otros errores llegan sin cambiar', async () => {
    responder({ statusCode: 400, message: ['La fecha de vencimiento debe ser posterior'] }, 400)

    const error = await repositorio.registrar(NUEVO_LOTE).catch((capturado: unknown) => capturado)

    expect(error).not.toBeInstanceOf(CodigoDeLoteEnUso)
    expect(esErrorApi(error) && error.tipo).toBe('validacion')
  })
})
