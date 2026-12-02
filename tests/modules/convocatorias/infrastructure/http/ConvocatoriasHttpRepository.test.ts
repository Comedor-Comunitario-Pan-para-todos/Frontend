import { http, HttpResponse } from 'msw'
import { describe, expect, it, vi } from 'vitest'
import { ConvocatoriaRepetida } from '@/modules/convocatorias/domain/ConvocatoriaRepetida.ts'
import { PuestoYaAsignado } from '@/modules/convocatorias/domain/PuestoYaAsignado.ts'
import { SinCupo } from '@/modules/convocatorias/domain/SinCupo.ts'
import { ConvocatoriasHttpRepository } from '@/modules/convocatorias/infrastructure/http/ConvocatoriasHttpRepository.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import { servidor } from '../../../../mocks/servidor.ts'
import {
  CONVOCATORIA_HOY,
  CONVOCATORIA_SABADO,
  DATOS_SABADO,
  DISPONIBILIDAD_CARLOS,
  DISPONIBILIDAD_ELENA,
  HOY,
} from '../../datosDePrueba.ts'

const repositorio = new ConvocatoriasHttpRepository(
  new AxiosHttpClient({
    baseUrl: '/api',
    sesion: { obtenerToken: () => 'jwt', alExpirarSesion: vi.fn() },
  }),
)

const CONVOCATORIAS = '*/api/voluntariado/convocatorias'
const DISPONIBILIDAD = '*/api/voluntariado/disponibilidad'
const ASIGNACIONES = '*/api/voluntariado/asignaciones'

// Como la manda el backend: con quién la creó y su correo, que la pantalla no necesita.
const SABADO_DTO = {
  id: 'con-sabado',
  fecha: '2026-12-05',
  franjaHoraria: 'MANANA_PREPARACION',
  horaInicio: '08:00:00',
  horaFin: '11:00:00',
  cuposTotales: 6,
  cuposAsignados: 4,
  estado: 'ABIERTA',
  creadoPorUsuarioId: 'usu-lucia',
  creadoPorUsuario: { id: 'usu-lucia', nombreCompleto: 'Lucía Rivera', email: 'l@comedor.test' },
}

const HOY_DTO = {
  ...SABADO_DTO,
  id: 'con-hoy',
  fecha: HOY,
  franjaHoraria: 'TARDE_CIERRE_LAVADO',
  horaInicio: '14:00',
  horaFin: '16:30',
  cuposTotales: 3,
  cuposAsignados: 3,
  estado: 'COMPLETA',
}

const CARLOS_DTO = {
  id: 'dis-carlos',
  convocatoriaId: 'con-sabado',
  voluntarioUsuarioId: 'usu-carlos',
  estado: 'POSTULADO',
  observaciones: null,
  fechaRegistro: DISPONIBILIDAD_CARLOS.respondidaEn,
  actualizadoEn: '2026-12-01T20:00:00.000Z',
  voluntario: { ...DISPONIBILIDAD_CARLOS.voluntario, email: 'carlos@comedor.test' },
}

const ELENA_DTO = {
  ...CARLOS_DTO,
  id: 'dis-elena',
  estado: 'CANCELADO',
  observaciones: `Solo en la mañana | Cancelado: ${DISPONIBILIDAD_ELENA.motivoCancelacion}`,
  fechaRegistro: '2026-11-29T10:00:00.000Z',
  actualizadoEn: DISPONIBILIDAD_ELENA.respondidaEn,
  voluntario: DISPONIBILIDAD_ELENA.voluntario,
}

// Como la manda el backend: con la respuesta completa, el turno y el correo del voluntario.
const PUESTO_DE_CARLOS_DTO = {
  id: 'asi-carlos',
  disponibilidadId: 'dis-carlos',
  estacionTrabajo: 'CONTROL_REJA',
  asistenciaConfirmada: false,
  checklistInduccionCompletado: false,
  notasDesempeno: null,
  disponibilidad: { ...CARLOS_DTO, estado: 'SELECCIONADO', convocatoria: SABADO_DTO },
}

const PUESTO_DE_CARLOS = {
  id: 'asi-carlos',
  idDisponibilidad: 'dis-carlos',
  idConvocatoria: 'con-sabado',
  puesto: 'CONTROL_REJA',
}

function pagina(data: unknown[], totalPages = 1) {
  return HttpResponse.json({ data, meta: { total: data.length, page: 1, limit: 100, totalPages } })
}

function rechazo(estado: number) {
  return HttpResponse.json({ statusCode: estado, message: 'No se pudo' }, { status: estado })
}

describe('ConvocatoriasHttpRepository', () => {
  describe('consultarDesde', () => {
    it('pide desde la fecha y solo conserva lo que se muestra', async () => {
      let consulta = ''
      servidor.use(
        http.get(CONVOCATORIAS, ({ request }) => {
          consulta = new URL(request.url).search
          return pagina([SABADO_DTO, HOY_DTO])
        }),
      )

      await expect(repositorio.consultarDesde(HOY)).resolves.toEqual([
        CONVOCATORIA_SABADO,
        CONVOCATORIA_HOY,
      ])
      expect(consulta).toBe('?desde=2026-12-01&page=1&limit=100')
    })

    it('recorre todas las páginas', async () => {
      servidor.use(
        http.get(CONVOCATORIAS, ({ request }) => {
          const numero = new URL(request.url).searchParams.get('page')
          return pagina([numero === '1' ? SABADO_DTO : HOY_DTO], 2)
        }),
      )

      await expect(repositorio.consultarDesde(HOY)).resolves.toEqual([
        CONVOCATORIA_SABADO,
        CONVOCATORIA_HOY,
      ])
    })

    it.each([
      ['sin horas', { ...SABADO_DTO, horaInicio: undefined, horaFin: undefined }],
      ['con una franja que no existe', { ...SABADO_DTO, franjaHoraria: 'NOCHE' }],
      ['sin cupos', { ...SABADO_DTO, cuposTotales: 0 }],
    ])('rechaza una convocatoria %s', async (_caso, dto) => {
      servidor.use(http.get(CONVOCATORIAS, () => pagina([dto])))

      await expect(repositorio.consultarDesde(HOY)).rejects.toMatchObject({
        tipo: 'respuesta-invalida',
      })
    })
  })

  it('consultar trae una sola convocatoria', async () => {
    servidor.use(http.get(`${CONVOCATORIAS}/con-sabado`, () => HttpResponse.json(SABADO_DTO)))

    await expect(repositorio.consultar('con-sabado')).resolves.toEqual(CONVOCATORIA_SABADO)
  })

  describe('publicar', () => {
    it('envía los datos con los nombres del servidor', async () => {
      let cuerpo: unknown
      servidor.use(
        http.post(CONVOCATORIAS, async ({ request }) => {
          cuerpo = await request.json()
          return HttpResponse.json(SABADO_DTO, { status: 201 })
        }),
      )

      await expect(repositorio.publicar(DATOS_SABADO)).resolves.toEqual(CONVOCATORIA_SABADO)
      expect(cuerpo).toEqual({
        fecha: '2026-12-05',
        franjaHoraria: 'MANANA_PREPARACION',
        horaInicio: '08:00',
        horaFin: '11:00',
        cuposTotales: 6,
      })
    })

    it('con un 409 avisa que ya había una para esa fecha y franja', async () => {
      servidor.use(http.post(CONVOCATORIAS, () => rechazo(409)))

      await expect(repositorio.publicar(DATOS_SABADO)).rejects.toBeInstanceOf(ConvocatoriaRepetida)
    })

    it('deja pasar los demás errores sin cambiarlos', async () => {
      servidor.use(http.post(CONVOCATORIAS, () => rechazo(500)))

      await expect(repositorio.publicar(DATOS_SABADO)).rejects.toMatchObject({ tipo: 'servidor' })
    })
  })

  describe('respuestas', () => {
    it('las de una convocatoria, con el motivo de quien canceló y sin correos', async () => {
      let consulta = ''
      servidor.use(
        http.get(DISPONIBILIDAD, ({ request }) => {
          consulta = new URL(request.url).search
          return HttpResponse.json([CARLOS_DTO, ELENA_DTO])
        }),
      )

      await expect(repositorio.consultarRespuestas('con-sabado')).resolves.toEqual([
        DISPONIBILIDAD_CARLOS,
        DISPONIBILIDAD_ELENA,
      ])
      expect(consulta).toBe('?convocatoriaId=con-sabado')
    })

    it('las del voluntario se piden sin convocatoria', async () => {
      let consulta = 'sin pedir'
      servidor.use(
        http.get(DISPONIBILIDAD, ({ request }) => {
          consulta = new URL(request.url).search
          return HttpResponse.json([CARLOS_DTO])
        }),
      )

      await expect(repositorio.consultarMisRespuestas()).resolves.toEqual([DISPONIBILIDAD_CARLOS])
      expect(consulta).toBe('')
    })

    it.each([null, 'Solo en la mañana'])('sin motivo guardado queda vacío (%s)', async (nota) => {
      const sinMotivo = { ...ELENA_DTO, observaciones: nota }
      servidor.use(http.get(DISPONIBILIDAD, () => HttpResponse.json([sinMotivo])))

      await expect(repositorio.consultarMisRespuestas()).resolves.toMatchObject([
        { motivoCancelacion: null },
      ])
    })

    it('quien volvió a confirmar ya no muestra el motivo anterior', async () => {
      const volvio = { ...ELENA_DTO, estado: 'POSTULADO' }
      servidor.use(http.get(DISPONIBILIDAD, () => HttpResponse.json([volvio])))

      await expect(repositorio.consultarMisRespuestas()).resolves.toMatchObject([
        { estado: 'POSTULADO', motivoCancelacion: null },
      ])
    })
  })

  describe('confirmar', () => {
    it('envía la convocatoria y limpia las observaciones', async () => {
      let cuerpo: unknown
      servidor.use(
        http.post(DISPONIBILIDAD, async ({ request }) => {
          cuerpo = await request.json()
          return HttpResponse.json(CARLOS_DTO, { status: 201 })
        }),
      )

      await repositorio.confirmar('con-sabado')

      expect(cuerpo).toEqual({ convocatoriaId: 'con-sabado', observaciones: '' })
    })

    it('con un 400 avisa que ya no hay cupo', async () => {
      servidor.use(http.post(DISPONIBILIDAD, () => rechazo(400)))

      await expect(repositorio.confirmar('con-sabado')).rejects.toBeInstanceOf(SinCupo)
    })

    it('si ya estaba confirmado lo da por hecho', async () => {
      servidor.use(http.post(DISPONIBILIDAD, () => rechazo(409)))

      await expect(repositorio.confirmar('con-sabado')).resolves.toBeUndefined()
    })

    it('deja pasar los demás errores sin cambiarlos', async () => {
      servidor.use(http.post(DISPONIBILIDAD, () => rechazo(500)))

      await expect(repositorio.confirmar('con-sabado')).rejects.toMatchObject({ tipo: 'servidor' })
    })
  })

  it('cancelar manda el motivo', async () => {
    let cuerpo: unknown
    servidor.use(
      http.patch(`${DISPONIBILIDAD}/dis-carlos/cancelar`, async ({ request }) => {
        cuerpo = await request.json()
        return HttpResponse.json({ ...CARLOS_DTO, estado: 'CANCELADO' })
      }),
    )

    await repositorio.cancelar('dis-carlos', 'Me cambiaron el turno.')

    expect(cuerpo).toEqual({ motivo: 'Me cambiaron el turno.' })
  })

  describe('puestos', () => {
    it('los de un turno, solo con lo que usa la pantalla', async () => {
      let consulta = ''
      servidor.use(
        http.get(ASIGNACIONES, ({ request }) => {
          consulta = new URL(request.url).search
          return HttpResponse.json([PUESTO_DE_CARLOS_DTO])
        }),
      )

      await expect(repositorio.consultarPuestos('con-sabado')).resolves.toEqual([PUESTO_DE_CARLOS])
      expect(consulta).toBe('?convocatoriaId=con-sabado')
    })

    it('los del voluntario se piden sin turno', async () => {
      let consulta = 'sin pedir'
      servidor.use(
        http.get(ASIGNACIONES, ({ request }) => {
          consulta = new URL(request.url).search
          return HttpResponse.json([PUESTO_DE_CARLOS_DTO])
        }),
      )

      await expect(repositorio.consultarMisPuestos()).resolves.toEqual([PUESTO_DE_CARLOS])
      expect(consulta).toBe('')
    })

    it('rechaza un puesto que no existe', async () => {
      const raro = { ...PUESTO_DE_CARLOS_DTO, estacionTrabajo: 'BODEGA' }
      servidor.use(http.get(ASIGNACIONES, () => HttpResponse.json([raro])))

      await expect(repositorio.consultarMisPuestos()).rejects.toMatchObject({
        tipo: 'respuesta-invalida',
      })
    })
  })

  describe('asignarPuesto', () => {
    it('envía la respuesta y el puesto con los nombres del servidor', async () => {
      let cuerpo: unknown
      servidor.use(
        http.post(ASIGNACIONES, async ({ request }) => {
          cuerpo = await request.json()
          return HttpResponse.json(
            { ...PUESTO_DE_CARLOS_DTO, disponibilidad: undefined },
            { status: 201 },
          )
        }),
      )

      await repositorio.asignarPuesto('dis-carlos', 'CONTROL_REJA')

      expect(cuerpo).toEqual({ disponibilidadId: 'dis-carlos', estacionTrabajo: 'CONTROL_REJA' })
    })

    it('con un 409 avisa que ya tenía puesto', async () => {
      servidor.use(http.post(ASIGNACIONES, () => rechazo(409)))

      await expect(repositorio.asignarPuesto('dis-carlos', 'CONTROL_REJA')).rejects.toBeInstanceOf(
        PuestoYaAsignado,
      )
    })

    it('deja pasar los demás errores sin cambiarlos', async () => {
      servidor.use(http.post(ASIGNACIONES, () => rechazo(400)))

      await expect(repositorio.asignarPuesto('dis-carlos', 'CONTROL_REJA')).rejects.toMatchObject({
        tipo: 'validacion',
      })
    })
  })
})
