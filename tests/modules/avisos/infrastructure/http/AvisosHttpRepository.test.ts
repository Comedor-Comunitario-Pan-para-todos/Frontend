import { http, HttpResponse, type JsonBodyType } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { AvisosHttpRepository } from '@/modules/avisos/infrastructure/http/AvisosHttpRepository.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'

// Como lo devuelve el backend (Backend#106).
const DTO_AVISO = {
  id: 'aviso-1',
  loteId: 'lote-1',
  codigoLote: 'LOT-2026-POLL-0001',
  nombreInsumo: 'Pollo en presas',
  tipo: 'PROXIMO_A_VENCER',
  mensaje: 'Alerta preventiva: el lote LOT-2026-POLL-0001 (Pollo en presas) vence en 3 día(s).',
  fechaVencimiento: '2026-12-02T00:00:00.000Z',
  diasRestantes: 3,
  rolDestino: 'COORDINADORA',
  leida: false,
  leidaPorId: null,
  leidaEn: null,
  createdAt: '2026-11-29T15:00:00.000Z',
  updatedAt: '2026-11-29T15:00:00.000Z',
}

const AVISO = {
  id: 'aviso-1',
  idLote: 'lote-1',
  codigoLote: 'LOT-2026-POLL-0001',
  insumo: 'Pollo en presas',
  tipo: 'PROXIMO_A_VENCER',
  fechaVencimiento: '2026-12-02',
}

const repositorio = new AvisosHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

function pagina(avisos: JsonBodyType[], page = 1, totalPages = 1) {
  return { data: avisos, total: avisos.length, page, limit: 100, totalPages }
}

describe('AvisosHttpRepository.consultarSinLeer', () => {
  it('pide GET /notificaciones sin leer y convierte cada aviso', async () => {
    const urls: URL[] = []
    servidor.use(
      http.get('*/api/notificaciones', ({ request }) => {
        urls.push(new URL(request.url))
        return HttpResponse.json(pagina([DTO_AVISO]))
      }),
    )

    const avisos = await repositorio.consultarSinLeer()

    expect(avisos).toEqual([AVISO])
    expect(urls).toHaveLength(1)
    expect(Object.fromEntries(urls[0]?.searchParams ?? [])).toEqual({
      leida: 'false',
      page: '1',
      limit: '100',
    })
  })

  it('junta todas las páginas', async () => {
    servidor.use(
      http.get('*/api/notificaciones', ({ request }) => {
        const numero = Number(new URL(request.url).searchParams.get('page'))
        const aviso = { ...DTO_AVISO, id: `aviso-${numero}`, loteId: `lote-${numero}` }
        return HttpResponse.json(pagina([aviso], numero, 3))
      }),
    )

    const avisos = await repositorio.consultarSinLeer()

    expect(avisos.map((aviso) => aviso.id)).toEqual(['aviso-1', 'aviso-2', 'aviso-3'])
  })

  it('lee el aviso de lote bloqueado', async () => {
    servidor.use(
      http.get('*/api/notificaciones', () =>
        HttpResponse.json(pagina([{ ...DTO_AVISO, tipo: 'LOTE_BLOQUEADO', diasRestantes: 0 }])),
      ),
    )

    const [aviso] = await repositorio.consultarSinLeer()

    expect(aviso?.tipo).toBe('LOTE_BLOQUEADO')
  })

  it('rechaza un tipo de aviso que no conoce', async () => {
    servidor.use(
      http.get('*/api/notificaciones', () =>
        HttpResponse.json(pagina([{ ...DTO_AVISO, tipo: 'OTRO' }])),
      ),
    )

    await expect(repositorio.consultarSinLeer()).rejects.toThrow()
  })

  it('deja pasar el 403 de quien no es Coordinadora', async () => {
    servidor.use(
      http.get('*/api/notificaciones', () =>
        HttpResponse.json(
          { statusCode: 403, message: 'Forbidden resource', error: 'Forbidden' },
          { status: 403 },
        ),
      ),
    )

    const error: unknown = await repositorio.consultarSinLeer().catch((e: unknown) => e)

    expect(esErrorApi(error) && error.estado).toBe(403)
  })
})

describe('AvisosHttpRepository.marcarLeido', () => {
  it('envía PATCH /notificaciones/:id/leida', async () => {
    const recibida: { metodo?: string; ruta?: string } = {}
    servidor.use(
      http.patch('*/api/notificaciones/:id/leida', ({ request }) => {
        recibida.metodo = request.method
        recibida.ruta = new URL(request.url).pathname
        return HttpResponse.json({ ...DTO_AVISO, leida: true })
      }),
    )

    await repositorio.marcarLeido('aviso-1')

    expect(recibida).toEqual({ metodo: 'PATCH', ruta: '/api/notificaciones/aviso-1/leida' })
  })

  it('no falla si el aviso ya no existe (404)', async () => {
    servidor.use(
      http.patch('*/api/notificaciones/:id/leida', () =>
        HttpResponse.json({ statusCode: 404, message: 'No se encontró' }, { status: 404 }),
      ),
    )

    await expect(repositorio.marcarLeido('aviso-1')).resolves.toBeUndefined()
  })

  it('deja pasar los demás errores', async () => {
    servidor.use(
      http.patch('*/api/notificaciones/:id/leida', () =>
        HttpResponse.json({ statusCode: 500, message: 'Internal server error' }, { status: 500 }),
      ),
    )

    const error: unknown = await repositorio.marcarLeido('aviso-1').catch((e: unknown) => e)

    expect(esErrorApi(error) && error.estado).toBe(500)
  })
})
