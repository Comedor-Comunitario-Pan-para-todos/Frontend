import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import {
  TIPOS_DE_EXCEPCION,
  type TipoExcepcion,
} from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import { LARGO_MAXIMO_JUSTIFICACION } from '@/modules/excepciones/domain/reglasDeExcepcion.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { coordinadorasActivasMock } from './cuentas.ts'
import { demora } from './demora.ts'
import { esCargaDePagina, esUuid, texto } from './lecturaDePeticion.ts'
import { nuevoId } from './nuevoId.ts'
import { camposDesconocidos, errorNest, solicitudInvalida } from './respuestasNest.ts'
import { turnoMock, turnoMockNumero } from './turnos.ts'

// Simula el módulo `excepciones-entrega` del backend (Backend#40) en memoria; al recargar vuelve
// al inicio. Diferencias con el backend actual, que siguen lo que se le pidió en esa issue:
// * `GET /excepciones-entrega/autorizadores` para que el voluntario pueda elegir a la Coordinadora;
// * `desde` y `hasta` cubren los días completos en hora de Colombia;
// * la lista no manda el documento de la persona ni el correo de quien autorizó.

/** El turno de José Aníbal (#002): la primera vez falla con 500, para probar «Reintentar». */
const TURNO_QUE_FALLA_UNA_VEZ = 2

/** El turno de Luz Dary (#003) ya tiene una excepción. */
const TURNO_CON_EXCEPCION = 3

const DIEZ_MINUTOS = 10 * 60_000

const PUEDEN_REGISTRAR: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO']
const PUEDEN_VER: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO', 'PRESIDENTE_JAC']
const CAMPOS = [
  'turnoId',
  'autorizadoPorUsuarioId',
  'tipoExcepcion',
  'justificacion',
  'cantidadRaciones',
]

interface ExcepcionMock {
  readonly id: string
  readonly turnoId: string
  readonly autorizadoPorUsuarioId: string
  readonly nombreAutorizador: string
  readonly tipoExcepcion: TipoExcepcion
  readonly justificacion: string
  readonly cantidadRaciones: number
  readonly fechaHora: string
}

let excepciones: ExcepcionMock[] = []
let sembradas = false
let yaFallo = false

export function reiniciarExcepcionesMock(): void {
  excepciones = []
  sembradas = false
  yaFallo = false
}

/** Se siembra en la primera petición: para entonces ya existen los turnos y las cuentas. */
function sembrar(): void {
  if (sembradas) return
  sembradas = true
  const turno = turnoMockNumero(TURNO_CON_EXCEPCION)
  const [autorizador] = coordinadorasActivasMock()
  if (!turno || !autorizador) return
  excepciones = [
    {
      id: nuevoId(),
      turnoId: turno.id,
      autorizadoPorUsuarioId: autorizador.id,
      nombreAutorizador: autorizador.nombreCompleto,
      tipoExcepcion: 'MERCADO_LLEVAR',
      justificacion: 'Familia numerosa, con cinco niños en casa.',
      cantidadRaciones: 1,
      fechaHora: new Date(Date.now() - DIEZ_MINUTOS).toISOString(),
    },
  ]
}

function enLista(excepcion: ExcepcionMock) {
  const turno = turnoMock(excepcion.turnoId)
  const { nombreAutorizador, ...datos } = excepcion
  const [nombres = '', ...apellidos] = (turno?.beneficiario.nombreCompleto ?? '').split(' ')

  return {
    ...datos,
    turno: turno && {
      id: turno.id,
      numeroTurno: turno.numero,
      beneficiario: { nombres, apellidos: apellidos.join(' ') },
    },
    autorizadoPorUsuario: {
      id: datos.autorizadoPorUsuarioId,
      nombreCompleto: nombreAutorizador,
    },
  }
}

function esTipo(valor: unknown): valor is TipoExcepcion {
  return TIPOS_DE_EXCEPCION.some((tipo) => tipo === valor)
}

function erroresDeRegistro(cuerpo: Record<string, unknown>): string[] {
  const errores = camposDesconocidos(cuerpo, CAMPOS)
  if (!esUuid(texto(cuerpo.turnoId))) errores.push('El turnoId debe ser un UUID válido')
  // El mock no exige UUID: las cuentas de prueba tienen ids cortos, como `mock-1`.
  if (texto(cuerpo.autorizadoPorUsuarioId) === '') {
    errores.push('El autorizadoPorUsuarioId es obligatorio')
  }
  if (!esTipo(cuerpo.tipoExcepcion)) errores.push('El tipo de excepción no es válido')
  const justificacion = texto(cuerpo.justificacion)
  if (justificacion === '') errores.push('La justificación es obligatoria y no puede estar vacía')
  if (justificacion.length > LARGO_MAXIMO_JUSTIFICACION) {
    errores.push('La justificación no puede superar los 255 caracteres')
  }
  const cantidad = cuerpo.cantidadRaciones ?? 1
  if (!Number.isInteger(cantidad) || Number(cantidad) < 1) {
    errores.push('La cantidad de raciones debe ser al menos 1')
  }
  return errores
}

type Identificar = (
  autorizacion: string | null,
) => { readonly id: string; readonly rol: Rol } | undefined

export function crearHandlersExcepciones(identificar: Identificar) {
  function rechazoDeAcceso(request: Request, roles: readonly Rol[]) {
    const usuario = identificar(request.headers.get('Authorization'))
    if (!usuario) return errorNest(401, 'Unauthorized', 'Unauthorized')
    if (!roles.includes(usuario.rol)) return errorNest(403, 'Forbidden resource', 'Forbidden')
    sembrar()
    return null
  }

  return [
    http.get('*/excepciones-entrega/autorizadores', async ({ request }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_REGISTRAR)
      if (rechazo) return rechazo

      return HttpResponse.json(
        coordinadorasActivasMock().map(({ id, nombreCompleto }) => ({ id, nombreCompleto })),
      )
    }),

    http.get('*/excepciones-entrega', async ({ request }) => {
      if (esCargaDePagina(request)) return
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_VER)
      if (rechazo) return rechazo

      const { searchParams } = new URL(request.url)
      const desde = searchParams.get('desde') ?? ''
      const hasta = searchParams.get('hasta') ?? '9999-12-31'
      const encontradas = excepciones.filter((excepcion) => {
        const fecha = fechaDeHoy(new Date(excepcion.fechaHora))
        return fecha >= desde && fecha <= hasta
      })
      return HttpResponse.json({
        data: encontradas.map(enLista),
        meta: { total: encontradas.length, page: 1, limit: 100, totalPages: 1 },
      })
    }),

    http.post('*/excepciones-entrega', async ({ request }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_REGISTRAR)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = erroresDeRegistro(cuerpo)
      if (errores.length > 0) return solicitudInvalida(errores)

      const turno = turnoMock(texto(cuerpo.turnoId))
      if (!turno) return errorNest(404, 'El turno de atención no existe', 'Not Found')
      if (excepciones.some((excepcion) => excepcion.turnoId === turno.id)) {
        return errorNest(
          409,
          `Ya existe una excepción de entrega registrada para el turno '${turno.id}'`,
          'Conflict',
        )
      }
      const autorizador = coordinadorasActivasMock().find(
        ({ id }) => id === cuerpo.autorizadoPorUsuarioId,
      )
      if (!autorizador) {
        return solicitudInvalida('El usuario autorizador debe tener rol de COORDINADORA')
      }
      if (turno.numero === TURNO_QUE_FALLA_UNA_VEZ && !yaFallo) {
        yaFallo = true
        return errorNest(500, 'Internal server error', 'Internal Server Error')
      }

      const guardada: ExcepcionMock = {
        id: nuevoId(),
        turnoId: turno.id,
        autorizadoPorUsuarioId: autorizador.id,
        nombreAutorizador: autorizador.nombreCompleto,
        tipoExcepcion: cuerpo.tipoExcepcion as TipoExcepcion,
        justificacion: texto(cuerpo.justificacion),
        cantidadRaciones: Number(cuerpo.cantidadRaciones ?? 1),
        fechaHora: new Date().toISOString(),
      }
      excepciones = [...excepciones, guardada]
      const { nombreAutorizador: _nombre, ...respuesta } = guardada
      return HttpResponse.json(respuesta, { status: 201 })
    }),
  ]
}
