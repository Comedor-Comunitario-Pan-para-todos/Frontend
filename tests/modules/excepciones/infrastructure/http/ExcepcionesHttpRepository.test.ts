import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { TurnoConExcepcion } from '@/modules/excepciones/domain/TurnoConExcepcion.ts'
import { ExcepcionesHttpRepository } from '@/modules/excepciones/infrastructure/http/ExcepcionesHttpRepository.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'
import { DATOS_ROSA, EXCEPCION_CARLOS, EXCEPCION_ROSA, LUCIA } from '../../datosDePrueba.ts'

const repositorio = new ExcepcionesHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

// Como la manda hoy el backend: con el documento y el correo, que la pantalla no necesita.
const ROSA_DTO = {
  id: 'exc-rosa',
  turnoId: 'tur-rosa',
  autorizadoPorUsuarioId: 'usu-lucia',
  tipoExcepcion: 'RACION_EXTRA',
  justificacion: EXCEPCION_ROSA.justificacion,
  cantidadRaciones: 1,
  fechaHora: EXCEPCION_ROSA.registradaEn,
  createdAt: EXCEPCION_ROSA.registradaEn,
  updatedAt: EXCEPCION_ROSA.registradaEn,
  turno: {
    id: 'tur-rosa',
    fecha: '2026-11-29',
    numeroTurno: 12,
    beneficiarioId: 'ben-rosa',
    beneficiario: {
      id: 'ben-rosa',
      nombres: 'Rosa',
      apellidos: 'Martínez',
      numeroDocumento: '24891034',
    },
  },
  autorizadoPorUsuario: { ...LUCIA, email: 'lucia@comedor.test' },
}

const CARLOS_DTO = {
  ...ROSA_DTO,
  id: 'exc-carlos',
  tipoExcepcion: 'MERCADO_LLEVAR',
  justificacion: EXCEPCION_CARLOS.justificacion,
  cantidadRaciones: 2,
  fechaHora: EXCEPCION_CARLOS.registradaEn,
  turno: {
    ...ROSA_DTO.turno,
    id: 'tur-carlos',
    numeroTurno: 7,
    beneficiario: { id: 'ben-carlos', nombres: 'Carlos Andrés', apellidos: 'Mejía' },
  },
}

function pagina(data: unknown[], totalPages = 1) {
  return HttpResponse.json({ data, meta: { total: data.length, page: 1, limit: 100, totalPages } })
}

function rechazo(estado: number, mensaje: string) {
  return HttpResponse.json({ statusCode: estado, message: mensaje }, { status: estado })
}

describe('ExcepcionesHttpRepository', () => {
  describe('consultarDeHoy', () => {
    beforeEach(() => {
      // 29 de noviembre de 2026 a las 7 p. m. en Bogotá: ya es 30 en UTC.
      vi.useFakeTimers({ toFake: ['Date'], now: new Date('2026-11-30T00:00:00Z') })
    })

    afterEach(() => {
      vi.useRealTimers()
    })

    it('pide las del día de hoy en Bogotá', async () => {
      let consulta = ''
      servidor.use(
        http.get('*/api/excepciones-entrega', ({ request }) => {
          consulta = new URL(request.url).search
          return pagina([])
        }),
      )

      await expect(repositorio.consultarDeHoy()).resolves.toEqual([])
      expect(consulta).toBe('?desde=2026-11-29&hasta=2026-11-29&page=1&limit=100')
    })

    it('solo conserva lo que se muestra: ni el documento ni el correo', async () => {
      servidor.use(http.get('*/api/excepciones-entrega', () => pagina([ROSA_DTO, CARLOS_DTO])))

      await expect(repositorio.consultarDeHoy()).resolves.toEqual([
        EXCEPCION_ROSA,
        EXCEPCION_CARLOS,
      ])
    })

    it('recorre todas las páginas', async () => {
      servidor.use(
        http.get('*/api/excepciones-entrega', ({ request }) => {
          const numero = new URL(request.url).searchParams.get('page')
          return pagina([numero === '1' ? ROSA_DTO : CARLOS_DTO], 2)
        }),
      )

      await expect(repositorio.consultarDeHoy()).resolves.toEqual([
        EXCEPCION_ROSA,
        EXCEPCION_CARLOS,
      ])
    })

    it.each([
      ['sin turno', { ...ROSA_DTO, turno: undefined }],
      ['sin quien autorizó', { ...ROSA_DTO, autorizadoPorUsuario: undefined }],
      ['con cantidad cero', { ...ROSA_DTO, cantidadRaciones: 0 }],
    ])('rechaza una excepción %s', async (_caso, dto) => {
      servidor.use(http.get('*/api/excepciones-entrega', () => pagina([dto])))

      await expect(repositorio.consultarDeHoy()).rejects.toMatchObject({
        tipo: 'respuesta-invalida',
      })
    })
  })

  it('consultarAutorizadores trae el código y el nombre de cada Coordinadora', async () => {
    servidor.use(
      http.get('*/api/excepciones-entrega/autorizadores', () =>
        HttpResponse.json([{ ...LUCIA, email: 'lucia@comedor.test' }]),
      ),
    )

    await expect(repositorio.consultarAutorizadores()).resolves.toEqual([LUCIA])
  })

  describe('registrar', () => {
    it('envía los datos con los nombres del servidor y entrega lo que él asignó', async () => {
      let cuerpo: unknown
      servidor.use(
        http.post('*/api/excepciones-entrega', async ({ request }) => {
          cuerpo = await request.json()
          // El backend no devuelve el turno ni a quien autorizó al guardar.
          const { turno: _turno, autorizadoPorUsuario: _autorizo, ...guardada } = ROSA_DTO
          return HttpResponse.json(guardada, { status: 201 })
        }),
      )

      await expect(repositorio.registrar(DATOS_ROSA)).resolves.toEqual({
        id: 'exc-rosa',
        registradaEn: EXCEPCION_ROSA.registradaEn,
      })
      expect(cuerpo).toEqual({
        turnoId: 'tur-rosa',
        autorizadoPorUsuarioId: 'usu-lucia',
        tipoExcepcion: 'RACION_EXTRA',
        justificacion: DATOS_ROSA.justificacion,
        cantidadRaciones: 1,
      })
    })

    it('con un 409 avisa que el turno ya tenía una excepción', async () => {
      servidor.use(
        http.post('*/api/excepciones-entrega', () => rechazo(409, 'Ya existe una excepción')),
      )

      await expect(repositorio.registrar(DATOS_ROSA)).rejects.toBeInstanceOf(TurnoConExcepcion)
    })

    it('deja pasar los demás errores sin cambiarlos', async () => {
      servidor.use(
        http.post('*/api/excepciones-entrega', () => rechazo(500, 'Internal server error')),
      )

      await expect(repositorio.registrar(DATOS_ROSA)).rejects.toMatchObject({ tipo: 'servidor' })
    })
  })
})
