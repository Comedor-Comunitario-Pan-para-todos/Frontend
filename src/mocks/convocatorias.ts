import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import {
  esFranja,
  type EstadoConvocatoria,
  type Franja,
} from '@/modules/convocatorias/domain/Convocatoria.ts'
import type { EstadoDisponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { esPuesto, type Puesto } from '@/modules/convocatorias/domain/Puesto.ts'
import { esHora } from '@/modules/convocatorias/domain/reglasDeConvocatoria.ts'
import { esFechaCalendario } from '@/shared/domain/fechaCalendario.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import type { AutorMock } from './autorMock.ts'
import { demora } from './demora.ts'
import { esUuid, texto } from './lecturaDePeticion.ts'
import { nuevoId } from './nuevoId.ts'
import { camposDesconocidos, errorNest, idInvalido, solicitudInvalida } from './respuestasNest.ts'

// Simula el módulo `voluntariado` del backend (Backend#52) en memoria; al recargar vuelve al
// inicio. Diferencias con el backend actual, que siguen lo que espera el front:
// * las convocatorias tienen `horaInicio` y `horaFin`;
// * no se publica en una fecha pasada y el motivo de la cancelación es obligatorio;
// * no manda el correo de la Coordinadora ni el de los voluntarios.
// Como el backend, conserva el puesto de quien canceló y no deja cambiar un puesto ya dado.

/** Publicar con estos cupos falla la primera vez con 500, para probar «Reintentar». */
export const CUPOS_QUE_FALLAN_UNA_VEZ = 13

/** Faltan estos días para el turno cuyo último cupo se lo lleva otra persona al confirmar. */
const DIAS_DEL_CUPO_DISPUTADO = 6

const UN_DIA_MS = 86_400_000
const UNA_HORA_MS = 3_600_000
const MARCA_DE_CANCELACION = 'Cancelado: '
const CAMPOS_CONVOCATORIA = ['fecha', 'franjaHoraria', 'horaInicio', 'horaFin', 'cuposTotales']
const CAMPOS_DISPONIBILIDAD = ['convocatoriaId', 'observaciones']
const CAMPOS_ASIGNACION = ['disponibilidadId', 'estacionTrabajo', 'notasDesempeno']
const LARGO_MAXIMO = 255

const SOLO_COORDINADORA: readonly Rol[] = ['COORDINADORA']
const RESPONDEN: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO']
const CONSULTAN: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO', 'PRESIDENTE_JAC']

interface ConvocatoriaMock {
  readonly id: string
  readonly fecha: string
  readonly franjaHoraria: Franja
  readonly horaInicio: string
  readonly horaFin: string
  readonly cuposTotales: number
}

interface DisponibilidadMock {
  readonly id: string
  readonly convocatoriaId: string
  readonly voluntario: AutorMock
  readonly estado: EstadoDisponibilidad
  readonly observaciones: string | null
  readonly fechaRegistro: string
  readonly actualizadoEn: string
}

const VOLUNTARIO: AutorMock = { id: 'mock-3', nombreCompleto: 'Voluntario de Prueba' }
const CARLOS: AutorMock = { id: 'cuenta-carlos.restrepo', nombreCompleto: 'Carlos Restrepo' }
const MARTA: AutorMock = { id: 'cuenta-marta.gomez', nombreCompleto: 'Marta Gómez' }
const ERNESTO: AutorMock = { id: 'cuenta-ernesto.morales', nombreCompleto: 'Ernesto Morales' }
const SILVIO: AutorMock = { id: 'cuenta-silvio.arango', nombreCompleto: 'Silvio Arango' }
const LUZ: AutorMock = { id: 'cuenta-luz.henao', nombreCompleto: 'Luz Dary Henao' }

interface AsignacionMock {
  readonly id: string
  readonly disponibilidadId: string
  readonly estacionTrabajo: Puesto
}

let convocatorias: ConvocatoriaMock[] = []
let disponibilidades: DisponibilidadMock[] = []
let asignaciones: AsignacionMock[] = []
let idDelCupoDisputado = ''
let yaFallo = false
/** Al asignarle puesto a esta respuesta, otra persona ya le dio uno: responde 409. */
let idDelPuestoDisputado = ''
/** Asignarle puesto a esta respuesta falla la primera vez con 500, para probar «Reintentar». */
let idDelPuestoQueFalla = ''

function enDias(dias: number): string {
  return fechaDeHoy(new Date(Date.now() + dias * UN_DIA_MS))
}

function convocatoria(
  dias: number,
  franjaHoraria: Franja,
  [horaInicio, horaFin]: readonly [string, string],
  cuposTotales: number,
): ConvocatoriaMock {
  return { id: nuevoId(), fecha: enDias(dias), franjaHoraria, horaInicio, horaFin, cuposTotales }
}

function respuesta(
  convocatoriaId: string,
  voluntario: AutorMock,
  haceHoras: number,
  motivo?: string,
): DisponibilidadMock {
  const momento = new Date(Date.now() - haceHoras * UNA_HORA_MS).toISOString()
  return {
    id: nuevoId(),
    convocatoriaId,
    voluntario,
    estado: motivo ? 'CANCELADO' : 'POSTULADO',
    observaciones: motivo ? `${MARCA_DE_CANCELACION}${motivo}` : null,
    fechaRegistro: momento,
    actualizadoEn: momento,
  }
}

function puesto(disponibilidad: DisponibilidadMock, estacionTrabajo: Puesto): AsignacionMock {
  return { id: nuevoId(), disponibilidadId: disponibilidad.id, estacionTrabajo }
}

export function reiniciarConvocatoriasMock(): void {
  const hoy = convocatoria(0, 'TARDE_CIERRE_LAVADO', ['14:00', '16:30'], 3)
  const hoyTemprano = convocatoria(0, 'MANANA_PREPARACION', ['08:00', '11:00'], 3)
  const pronto = convocatoria(2, 'MANANA_PREPARACION', ['08:00', '11:00'], 4)
  const manana = convocatoria(4, 'MANANA_PREPARACION', ['08:00', '11:00'], 6)
  const mediodia = convocatoria(4, 'MEDIODIA_SERVICIO', ['11:00', '14:00'], 5)
  const disputada = convocatoria(
    DIAS_DEL_CUPO_DISPUTADO,
    'MEDIODIA_SERVICIO',
    ['11:00', '14:00'],
    2,
  )

  yaFallo = false
  idDelCupoDisputado = disputada.id
  const deHoy = [CARLOS, MARTA, ERNESTO].map((quien, i) => respuesta(hoy.id, quien, 40 - i))
  // Turno de hoy con cupo: el voluntario de prueba lo confirma y la Coordinadora le da puesto.
  const deHoyTemprano = [SILVIO, CARLOS].map((quien, i) => respuesta(hoyTemprano.id, quien, 50 - i))
  const delVoluntario = respuesta(pronto.id, VOLUNTARIO, 26)
  const deManana = [CARLOS, MARTA, ERNESTO, SILVIO].map((quien, i) =>
    respuesta(manana.id, quien, 30 - i),
  )
  const cancelada = respuesta(manana.id, LUZ, 3, 'Ese día le cambiaron el turno en el trabajo.')

  idDelPuestoDisputado = deManana[1].id
  idDelPuestoQueFalla = deManana[2].id
  convocatorias = [mediodia, disputada, hoy, hoyTemprano, manana, pronto]
  disponibilidades = [
    ...deHoy,
    ...deHoyTemprano,
    delVoluntario,
    respuesta(pronto.id, MARTA, 20),
    ...deManana,
    cancelada,
    respuesta(disputada.id, CARLOS, 12),
  ]
  asignaciones = [
    puesto(deHoy[0], 'CONTROL_REJA'),
    puesto(deHoy[2], 'COCINA_PESAJE'),
    puesto(deHoyTemprano[0], 'LAVADO_MENAJE'),
    puesto(delVoluntario, 'SERVIR_SALON'),
    puesto(deManana[0], 'CONTROL_REJA'),
    puesto(deManana[3], 'SERVIR_SALON'),
    // Canceló después de tener puesto: el backend lo conserva, la pantalla no lo muestra.
    puesto(cancelada, 'LAVADO_MENAJE'),
  ]
}

reiniciarConvocatoriasMock()

/** Deja el módulo sin convocatorias, para probar los estados vacíos. */
export function vaciarConvocatoriasMock(): void {
  convocatorias = []
  disponibilidades = []
  asignaciones = []
}

function vigentesDe(convocatoriaId: string): DisponibilidadMock[] {
  return disponibilidades.filter(
    (d) => d.convocatoriaId === convocatoriaId && d.estado !== 'CANCELADO',
  )
}

function aDto(guardada: ConvocatoriaMock) {
  const cuposAsignados = vigentesDe(guardada.id).length
  const estado: EstadoConvocatoria =
    cuposAsignados >= guardada.cuposTotales ? 'COMPLETA' : 'ABIERTA'
  return { ...guardada, cuposAsignados, estado }
}

function erroresDePublicacion(cuerpo: Record<string, unknown>): string[] {
  const errores = camposDesconocidos(cuerpo, CAMPOS_CONVOCATORIA)
  const fecha = texto(cuerpo.fecha)
  if (!esFechaCalendario(fecha)) {
    errores.push('La fecha debe cumplir con el formato AAAA-MM-DD')
  } else if (fecha < fechaDeHoy()) {
    errores.push('La fecha no puede ser anterior a hoy')
  }
  if (!esFranja(texto(cuerpo.franjaHoraria))) errores.push('La franja horaria no es válida')
  const inicio = texto(cuerpo.horaInicio)
  const fin = texto(cuerpo.horaFin)
  if (!esHora(inicio) || !esHora(fin) || fin <= inicio) {
    errores.push('La hora de fin debe ser posterior a la de inicio')
  }
  if (!Number.isInteger(cuerpo.cuposTotales) || Number(cuerpo.cuposTotales) < 1) {
    errores.push('Los cupos totales deben ser al menos 1')
  }
  return errores
}

function asignacionADto(asignacion: AsignacionMock) {
  const disponibilidad = disponibilidades.find((d) => d.id === asignacion.disponibilidadId)
  const turno = convocatorias.find((c) => c.id === disponibilidad?.convocatoriaId)
  return {
    ...asignacion,
    asistenciaConfirmada: false,
    checklistInduccionCompletado: false,
    notasDesempeno: null,
    disponibilidad: disponibilidad && {
      ...disponibilidad,
      voluntarioUsuarioId: disponibilidad.voluntario.id,
      convocatoria: turno && aDto(turno),
    },
  }
}

function guardar(cambiada: DisponibilidadMock): void {
  disponibilidades = disponibilidades.map((d) => (d.id === cambiada.id ? cambiada : d))
}

type Identificar = (
  autorizacion: string | null,
) => { readonly id: string; readonly nombreCompleto: string; readonly rol: Rol } | undefined

export function crearHandlersConvocatorias(identificar: Identificar) {
  function entrar(request: Request, roles: readonly Rol[]) {
    const usuario = identificar(request.headers.get('Authorization'))
    if (!usuario) return { rechazo: errorNest(401, 'Unauthorized', 'Unauthorized') }
    if (!roles.includes(usuario.rol)) {
      return { rechazo: errorNest(403, 'Forbidden resource', 'Forbidden') }
    }
    return { usuario }
  }

  return [
    http.get('*/voluntariado/convocatorias', async ({ request }) => {
      await demora()
      const { rechazo } = entrar(request, CONSULTAN)
      if (rechazo) return rechazo

      const { searchParams } = new URL(request.url)
      const desde = searchParams.get('desde') ?? ''
      const encontradas = convocatorias.filter(({ fecha }) => fecha >= desde).map(aDto)
      return HttpResponse.json({
        data: encontradas,
        meta: { total: encontradas.length, page: 1, limit: 100, totalPages: 1 },
      })
    }),

    http.get('*/voluntariado/convocatorias/:id', async ({ request, params }) => {
      await demora()
      const { rechazo } = entrar(request, CONSULTAN)
      if (rechazo) return rechazo

      const id = String(params.id)
      if (!esUuid(id)) return idInvalido()
      const encontrada = convocatorias.find((c) => c.id === id)
      if (!encontrada) return errorNest(404, `Convocatoria con ID ${id} no encontrada`, 'Not Found')
      return HttpResponse.json(aDto(encontrada))
    }),

    http.post('*/voluntariado/convocatorias', async ({ request }) => {
      await demora()
      const { rechazo } = entrar(request, SOLO_COORDINADORA)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = erroresDePublicacion(cuerpo)
      if (errores.length > 0) return solicitudInvalida(errores)
      const fecha = texto(cuerpo.fecha)
      const franjaHoraria = cuerpo.franjaHoraria as Franja
      if (convocatorias.some((c) => c.fecha === fecha && c.franjaHoraria === franjaHoraria)) {
        return errorNest(
          409,
          `Ya existe una convocatoria registrada para la fecha ${fecha} y franja horaria ${franjaHoraria}`,
          'Conflict',
        )
      }
      if (cuerpo.cuposTotales === CUPOS_QUE_FALLAN_UNA_VEZ && !yaFallo) {
        yaFallo = true
        return errorNest(500, 'Internal server error', 'Internal Server Error')
      }

      const nueva: ConvocatoriaMock = {
        id: nuevoId(),
        fecha,
        franjaHoraria,
        horaInicio: texto(cuerpo.horaInicio),
        horaFin: texto(cuerpo.horaFin),
        cuposTotales: Number(cuerpo.cuposTotales),
      }
      convocatorias = [...convocatorias, nueva]
      return HttpResponse.json(aDto(nueva), { status: 201 })
    }),

    http.get('*/voluntariado/disponibilidad', async ({ request }) => {
      await demora()
      const { rechazo, usuario } = entrar(request, RESPONDEN)
      if (rechazo) return rechazo

      const convocatoriaId = new URL(request.url).searchParams.get('convocatoriaId')
      return HttpResponse.json(
        disponibilidades
          .filter((d) => convocatoriaId === null || d.convocatoriaId === convocatoriaId)
          .filter((d) => usuario.rol !== 'VOLUNTARIO' || d.voluntario.id === usuario.id),
      )
    }),

    http.post('*/voluntariado/disponibilidad', async ({ request }) => {
      await demora()
      const { rechazo, usuario } = entrar(request, RESPONDEN)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = camposDesconocidos(cuerpo, CAMPOS_DISPONIBILIDAD)
      const convocatoriaId = texto(cuerpo.convocatoriaId)
      if (!esUuid(convocatoriaId)) {
        errores.push('El identificador de convocatoria debe ser un UUID válido')
      }
      if (errores.length > 0) return solicitudInvalida(errores)
      const elegida = convocatorias.find((c) => c.id === convocatoriaId)
      if (!elegida) return errorNest(404, 'La convocatoria seleccionada no existe', 'Not Found')

      const previa = disponibilidades.find(
        (d) => d.convocatoriaId === convocatoriaId && d.voluntario.id === usuario.id,
      )
      if (previa && previa.estado !== 'CANCELADO') {
        return errorNest(
          409,
          'El voluntario ya se encuentra registrado en esta convocatoria',
          'Conflict',
        )
      }
      if (convocatoriaId === idDelCupoDisputado) {
        idDelCupoDisputado = ''
        disponibilidades = [...disponibilidades, respuesta(convocatoriaId, SILVIO, 0)]
      }
      if (aDto(elegida).estado === 'COMPLETA') {
        return solicitudInvalida(
          'La convocatoria no está disponible para postulaciones (Estado: COMPLETA)',
        )
      }

      const voluntario = { id: usuario.id, nombreCompleto: usuario.nombreCompleto }
      const nueva = respuesta(convocatoriaId, voluntario, 0)
      if (previa) {
        guardar({ ...nueva, id: previa.id, fechaRegistro: previa.fechaRegistro })
      } else {
        disponibilidades = [...disponibilidades, nueva]
      }
      return HttpResponse.json({ ...nueva, id: previa?.id ?? nueva.id }, { status: 201 })
    }),

    http.patch('*/voluntariado/disponibilidad/:id/cancelar', async ({ request, params }) => {
      await demora()
      const { rechazo, usuario } = entrar(request, RESPONDEN)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const motivo = texto(cuerpo.motivo)
      const errores = camposDesconocidos(cuerpo, ['motivo'])
      if (motivo === '') errores.push('El motivo es obligatorio')
      if (motivo.length > LARGO_MAXIMO) {
        errores.push('El motivo no puede superar los 255 caracteres')
      }
      if (errores.length > 0) return solicitudInvalida(errores)

      const guardada = disponibilidades.find((d) => d.id === params.id)
      if (!guardada) {
        return errorNest(404, 'La postulación de disponibilidad no fue encontrada', 'Not Found')
      }
      if (guardada.voluntario.id !== usuario.id && usuario.rol !== 'COORDINADORA') {
        return errorNest(
          403,
          'No tiene permisos para cancelar la postulación de otro voluntario',
          'Forbidden',
        )
      }
      if (guardada.estado === 'CANCELADO') {
        return solicitudInvalida('La postulación ya se encuentra cancelada')
      }

      const cancelada: DisponibilidadMock = {
        ...guardada,
        estado: 'CANCELADO',
        observaciones: `${MARCA_DE_CANCELACION}${motivo}`,
        actualizadoEn: new Date().toISOString(),
      }
      guardar(cancelada)
      return HttpResponse.json(cancelada)
    }),

    http.get('*/voluntariado/asignaciones', async ({ request }) => {
      await demora()
      const { rechazo, usuario } = entrar(request, RESPONDEN)
      if (rechazo) return rechazo

      const convocatoriaId = new URL(request.url).searchParams.get('convocatoriaId')
      const dtos = asignaciones.map(asignacionADto)
      return HttpResponse.json(
        dtos
          .filter(
            (a) => convocatoriaId === null || a.disponibilidad?.convocatoriaId === convocatoriaId,
          )
          .filter(
            (a) => usuario.rol !== 'VOLUNTARIO' || a.disponibilidad?.voluntario.id === usuario.id,
          ),
      )
    }),

    http.post('*/voluntariado/asignaciones', async ({ request }) => {
      await demora()
      const { rechazo } = entrar(request, SOLO_COORDINADORA)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = camposDesconocidos(cuerpo, CAMPOS_ASIGNACION)
      const disponibilidadId = texto(cuerpo.disponibilidadId)
      const estacionTrabajo = texto(cuerpo.estacionTrabajo)
      if (!esUuid(disponibilidadId)) {
        errores.push('El identificador de disponibilidad debe ser un UUID válido')
      }
      if (!esPuesto(estacionTrabajo)) {
        errores.push(
          'La estación de trabajo debe ser CONTROL_REJA, COCINA_PESAJE, SERVIR_SALON o LAVADO_MENAJE',
        )
      }
      if (errores.length > 0 || !esPuesto(estacionTrabajo)) return solicitudInvalida(errores)

      const disponibilidad = disponibilidades.find((d) => d.id === disponibilidadId)
      if (!disponibilidad) {
        return errorNest(
          404,
          'La postulación de disponibilidad del voluntario no fue encontrada',
          'Not Found',
        )
      }
      if (disponibilidad.estado === 'CANCELADO') {
        return solicitudInvalida(
          'No se puede asignar tarea a una postulación que ha sido cancelada',
        )
      }
      if (disponibilidadId === idDelPuestoDisputado) {
        idDelPuestoDisputado = ''
        asignaciones = [...asignaciones, puesto(disponibilidad, 'COCINA_PESAJE')]
      }
      if (asignaciones.some((a) => a.disponibilidadId === disponibilidadId)) {
        return errorNest(
          409,
          'El voluntario ya cuenta con una estación de trabajo asignada para este turno',
          'Conflict',
        )
      }
      if (disponibilidadId === idDelPuestoQueFalla) {
        idDelPuestoQueFalla = ''
        return errorNest(500, 'Internal server error', 'Internal Server Error')
      }

      const nueva = puesto(disponibilidad, estacionTrabajo)
      asignaciones = [...asignaciones, nueva]
      guardar({ ...disponibilidad, estado: 'SELECCIONADO' })
      // Como el backend: la respuesta no trae la postulación ni el turno.
      return HttpResponse.json(
        { ...asignacionADto(nueva), disponibilidad: undefined },
        { status: 201 },
      )
    }),
  ]
}
