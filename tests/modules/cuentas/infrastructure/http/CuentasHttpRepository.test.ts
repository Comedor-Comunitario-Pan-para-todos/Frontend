import { http, HttpResponse, type JsonBodyType } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import type { CriteriosCuentas } from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import { CorreoEnUso } from '@/modules/cuentas/domain/CorreoEnUso.ts'
import { FILTRO_INICIAL } from '@/modules/cuentas/domain/filtroCuentas.ts'
import { CuentasHttpRepository } from '@/modules/cuentas/infrastructure/http/CuentasHttpRepository.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'

const DTO_ANA = {
  id: 'c-1',
  email: 'ana.torres@comedor.test',
  nombreCompleto: 'Ana Torres',
  rol: 'COORDINADORA',
  activo: false,
  createdAt: '2026-10-01T09:00:00.000Z',
  updatedAt: '2026-11-20T14:30:00.000Z',
}

const CRITERIOS: CriteriosCuentas = { ...FILTRO_INICIAL, porPagina: 10 }

const repositorio = new CuentasHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

function responder() {
  const recibida: { metodo?: string; url?: URL } = {}
  servidor.use(
    http.all('*/api/usuarios*', ({ request }) => {
      recibida.metodo = request.method
      recibida.url = new URL(request.url)
      return HttpResponse.json({
        data: [DTO_ANA],
        meta: { total: 21, page: 3, limit: 10, totalPages: 3 },
      })
    }),
  )
  return recibida
}

const NUEVA = {
  nombreCompleto: 'Ana Torres',
  email: 'ana.torres@comedor.test',
  rol: 'COORDINADORA',
  contrasenaTemporal: 'Temporal2026',
} as const

function responderConCuerpo(respuesta: JsonBodyType, estado: number) {
  const recibida: { metodo?: string; url?: URL; cuerpo?: unknown } = {}
  servidor.use(
    http.all('*/api/usuarios*', async ({ request }) => {
      recibida.metodo = request.method
      recibida.url = new URL(request.url)
      const cuerpo = await request.text()
      recibida.cuerpo = cuerpo === '' ? undefined : JSON.parse(cuerpo)
      return HttpResponse.json(respuesta, { status: estado })
    }),
  )
  return recibida
}

function parametros(url: URL | undefined) {
  return Object.fromEntries(url?.searchParams ?? [])
}

describe('CuentasHttpRepository', () => {
  it('consultar envía GET /usuarios y convierte la página', async () => {
    const recibida = responder()

    const pagina = await repositorio.consultar(CRITERIOS)

    expect(recibida.metodo).toBe('GET')
    expect(recibida.url?.pathname).toBe('/api/usuarios')
    expect(pagina).toEqual({
      cuentas: [
        {
          id: 'c-1',
          email: 'ana.torres@comedor.test',
          nombreCompleto: 'Ana Torres',
          rol: 'COORDINADORA',
          activa: false,
          actualizadaEn: '2026-11-20T14:30:00.000Z',
        },
      ],
      total: 21,
      pagina: 3,
      totalPaginas: 3,
    })
  })

  it('sin búsqueda, rol ni estado solo envía la página y el tamaño', async () => {
    const recibida = responder()

    await repositorio.consultar({ ...CRITERIOS, pagina: 2 })

    expect(parametros(recibida.url)).toEqual({ page: '2', limit: '10' })
  })

  it('envía la búsqueda y el rol elegidos', async () => {
    const recibida = responder()

    await repositorio.consultar({ ...CRITERIOS, busqueda: 'Ana Torres', rol: 'DONANTE' })

    expect(parametros(recibida.url)).toMatchObject({ search: 'Ana Torres', rol: 'DONANTE' })
  })

  it.each([
    ['activas', 'true'],
    ['inactivas', 'false'],
  ] as const)('el estado %s se envía como activo=%s', async (estado, activo) => {
    const recibida = responder()

    await repositorio.consultar({ ...CRITERIOS, estado })

    expect(parametros(recibida.url)).toMatchObject({ activo })
  })

  it('una cancelación detiene la consulta', async () => {
    responder()
    const controlador = new AbortController()
    controlador.abort()

    await expect(repositorio.consultar(CRITERIOS, controlador.signal)).rejects.toThrow()
  })

  it('crear envía POST /usuarios con la contraseña como password y devuelve la cuenta', async () => {
    const recibida = responderConCuerpo(DTO_ANA, 201)

    const cuenta = await repositorio.crear(NUEVA)

    expect(recibida.metodo).toBe('POST')
    expect(recibida.url?.pathname).toBe('/api/usuarios')
    expect(recibida.cuerpo).toEqual({
      nombreCompleto: 'Ana Torres',
      email: 'ana.torres@comedor.test',
      rol: 'COORDINADORA',
      password: 'Temporal2026',
    })
    expect(cuenta).toMatchObject({ id: 'c-1', activa: false })
  })

  it('un 409 al crear se convierte en CorreoEnUso', async () => {
    responderConCuerpo(
      {
        statusCode: 409,
        message: 'Ya existe un usuario con este correo electrónico',
        error: 'Conflict',
      },
      409,
    )

    await expect(repositorio.crear(NUEVA)).rejects.toBeInstanceOf(CorreoEnUso)
  })

  it('otros errores al crear llegan sin cambiar', async () => {
    responderConCuerpo({ statusCode: 500, message: 'Error' }, 500)

    const error = await repositorio.crear(NUEVA).catch((capturado: unknown) => capturado)

    expect(error).not.toBeInstanceOf(CorreoEnUso)
    expect(esErrorApi(error)).toBe(true)
  })

  it('editar envía PATCH /usuarios/:id con los cambios', async () => {
    const recibida = responderConCuerpo(DTO_ANA, 200)

    const cuenta = await repositorio.editar('c-1', { rol: 'VOLUNTARIO' })

    expect(recibida.metodo).toBe('PATCH')
    expect(recibida.url?.pathname).toBe('/api/usuarios/c-1')
    expect(recibida.cuerpo).toEqual({ rol: 'VOLUNTARIO' })
    expect(cuenta).toMatchObject({ id: 'c-1' })
  })

  it('un 409 por correo al editar se convierte en CorreoEnUso', async () => {
    responderConCuerpo(
      { statusCode: 409, message: 'Ya existe un usuario con este correo electrónico' },
      409,
    )

    await expect(repositorio.editar('c-1', { email: 'x@y.co' })).rejects.toBeInstanceOf(CorreoEnUso)
  })

  it('un 409 por la última Coordinadora llega sin cambiar, con su mensaje', async () => {
    responderConCuerpo(
      {
        statusCode: 409,
        message: 'Debe existir al menos una COORDINADORA activa en el sistema',
      },
      409,
    )

    const error = await repositorio
      .editar('c-1', { rol: 'VOLUNTARIO' })
      .catch((capturado: unknown) => capturado)

    expect(error).not.toBeInstanceOf(CorreoEnUso)
    expect(esErrorApi(error) && error.mensajesServidor).toEqual([
      'Debe existir al menos una COORDINADORA activa en el sistema',
    ])
  })

  it.each([
    ['desactivar', '/api/usuarios/c-1/desactivar'],
    ['activar', '/api/usuarios/c-1/activar'],
  ] as const)('%s envía PATCH %s sin cuerpo y devuelve la cuenta', async (accion, ruta) => {
    const recibida = responderConCuerpo(DTO_ANA, 200)

    const cuenta = await repositorio[accion]('c-1')

    expect(recibida.metodo).toBe('PATCH')
    expect(recibida.url?.pathname).toBe(ruta)
    expect(recibida.cuerpo).toBeUndefined()
    expect(cuenta).toMatchObject({ id: 'c-1', activa: false })
  })
})
