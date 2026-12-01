import { http, HttpResponse, type JsonBodyType } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import {
  esEquipoNoDisponible,
  EquipoNoDisponible,
} from '@/modules/cadenaFrio/domain/EquipoNoDisponible.ts'
import { CadenaFrioHttpRepository } from '@/modules/cadenaFrio/infrastructure/http/CadenaFrioHttpRepository.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'
import { CONGELADOR, INCIDENTE_NEVERA, NEVERA_COCINA, REPORTE_NEVERA } from '../../datosDePrueba.ts'

const DTO_INCIDENTE = {
  id: 'inc-1',
  equipoId: 'eq-nevera',
  temperaturaObservada: 12.5,
  minutosTranscurridos: 90,
  insumosAfectados: ['Leche entera', 'Queso campesino'],
  accionCorrectiva: 'Se pasó todo al congelador.',
  reportadoPorId: 'usu-marta',
  registradoEn: '2026-12-01T14:30:00.000Z',
}

const repositorio = new CadenaFrioHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

function responder(ruta: string, respuesta: JsonBodyType, estado = 200) {
  const recibida: { metodo?: string; ruta?: string; cuerpo?: unknown } = {}
  servidor.use(
    http.all(`*/api/${ruta}`, async ({ request }) => {
      recibida.metodo = request.method
      recibida.ruta = new URL(request.url).pathname
      const cuerpo = await request.text()
      recibida.cuerpo = cuerpo === '' ? undefined : JSON.parse(cuerpo)
      return HttpResponse.json(respuesta, { status: estado })
    }),
  )
  return recibida
}

describe('CadenaFrioHttpRepository.listarEquipos', () => {
  it('envía GET /equipos-refrigeracion y devuelve los equipos', async () => {
    const recibida = responder('equipos-refrigeracion', [NEVERA_COCINA, CONGELADOR])

    const equipos = await repositorio.listarEquipos()

    expect(recibida.metodo).toBe('GET')
    expect(recibida.ruta).toBe('/api/equipos-refrigeracion')
    expect(equipos).toEqual([NEVERA_COCINA, CONGELADOR])
  })

  it.each([
    ['un tipo desconocido', { tipo: 'VITRINA' }],
    ['sin saber si está activo', { activo: undefined }],
  ])('rechaza un equipo con %s', async (_caso, cambio) => {
    responder('equipos-refrigeracion', [{ ...NEVERA_COCINA, ...cambio }])

    const error = await repositorio.listarEquipos().catch((capturado: unknown) => capturado)

    expect(esErrorApi(error) && error.tipo).toBe('respuesta-invalida')
  })

  it('una cancelación detiene la consulta', async () => {
    responder('equipos-refrigeracion', [])
    const controlador = new AbortController()
    controlador.abort()

    await expect(repositorio.listarEquipos(controlador.signal)).rejects.toThrow()
  })
})

describe('CadenaFrioHttpRepository.registrar', () => {
  it('envía POST /incidentes-cadena-frio con los nombres del backend', async () => {
    const recibida = responder('incidentes-cadena-frio', DTO_INCIDENTE, 201)

    const incidente = await repositorio.registrar(REPORTE_NEVERA)

    expect(recibida.metodo).toBe('POST')
    expect(recibida.ruta).toBe('/api/incidentes-cadena-frio')
    expect(recibida.cuerpo).toEqual({
      equipoId: 'eq-nevera',
      temperaturaObservada: 12.5,
      minutosTranscurridos: 90,
      insumosAfectados: ['Leche entera', 'Queso campesino'],
      accionCorrectiva: 'Se pasó todo al congelador.',
    })
    expect(incidente).toEqual(INCIDENTE_NEVERA)
  })

  it.each([
    ['una temperatura como texto', { temperaturaObservada: '12.5' }],
    ['minutos con decimales', { minutosTranscurridos: 1.5 }],
    ['una hora que no es ISO', { registradoEn: '01/12/2026' }],
  ])('rechaza la respuesta con %s', async (_caso, cambio) => {
    responder('incidentes-cadena-frio', { ...DTO_INCIDENTE, ...cambio }, 201)

    const error = await repositorio
      .registrar(REPORTE_NEVERA)
      .catch((capturado: unknown) => capturado)

    expect(esErrorApi(error) && error.tipo).toBe('respuesta-invalida')
  })

  it('un 404 se convierte en EquipoNoDisponible', async () => {
    responder(
      'incidentes-cadena-frio',
      {
        statusCode: 404,
        message: 'El equipo de refrigeración no existe o está inactivo',
        error: 'Not Found',
      },
      404,
    )

    const error = await repositorio
      .registrar(REPORTE_NEVERA)
      .catch((capturado: unknown) => capturado)

    expect(error).toBeInstanceOf(EquipoNoDisponible)
    expect(esEquipoNoDisponible(error)).toBe(true)
    expect(esErrorApi((error as Error).cause)).toBe(true)
  })

  it('otros errores llegan sin cambiar', async () => {
    responder('incidentes-cadena-frio', { statusCode: 400, message: ['Reporte inválido'] }, 400)

    const error = await repositorio
      .registrar(REPORTE_NEVERA)
      .catch((capturado: unknown) => capturado)

    expect(esEquipoNoDisponible(error)).toBe(false)
    expect(esErrorApi(error) && error.tipo).toBe('validacion')
  })
})
