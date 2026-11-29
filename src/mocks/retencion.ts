import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import type { AutorMock } from './autorMock.ts'
import { demora } from './demora.ts'
import { esCargaDePagina } from './lecturaDePeticion.ts'
import { nuevoId } from './nuevoId.ts'
import { camposDesconocidos, errorNest, solicitudInvalida } from './respuestasNest.ts'

// Simula el módulo `retencion` del backend (Backend#70) con los ajustes que se le pidieron: el
// `PUT` sin contraseña y los nombres de quien hizo cada cambio. Vive en memoria; al recargar la
// página vuelve al estado inicial.

/** La primera vez que se guardan los datos básicos por 30 meses falla con 500, para probar «Reintentar». */
export const DIAS_BASICOS_QUE_FALLAN_UNA_VEZ = 900

const ROLES_PERMITIDOS: readonly Rol[] = ['COORDINADORA']
const CAMPOS = ['diasBasicos', 'diasSensibles'] as const
const MAXIMO_DE_DIAS = 36_500
const MAXIMO_DE_EVENTOS = 100
const UN_DIA_MS = 86_400_000
const DIAS_CON_REVISION = 12
/** Las 2:00 a. m. en Colombia. */
const HORA_UTC_DE_LA_REVISION = 7

interface PlazosMock {
  readonly diasBasicos: number
  readonly diasSensibles: number
}

interface PoliticaMock extends PlazosMock {
  readonly actualizadaPorId: string
  readonly actualizadaPorNombre: string
  readonly actualizadaEn: string
}

interface EventoMock {
  readonly id: string
  readonly evento: 'CAMBIO_POLITICA' | 'VERIFICACION'
  readonly operadorId: string | null
  readonly operadorNombre: string | null
  readonly registradoEn: string
  readonly anterior: PlazosMock | null
  readonly vigente: PlazosMock | null
  readonly basicosPendientes: number | null
  readonly sensiblesPendientes: number | null
}

const COORDINADORA: AutorMock = { id: 'mock-1', nombreCompleto: 'Coordinación de Prueba' }
const PLAZOS_INICIALES: PlazosMock = { diasBasicos: 1095, diasSensibles: 365 }
const PLAZOS_VIGENTES: PlazosMock = { diasBasicos: 730, diasSensibles: 365 }

let politica: PoliticaMock | null = null
let historial: EventoMock[] = []
let yaFallo = false

function cambio(
  registradoEn: string,
  operador: AutorMock,
  anterior: PlazosMock | null,
  vigente: PlazosMock,
): EventoMock {
  return {
    id: nuevoId(),
    evento: 'CAMBIO_POLITICA',
    operadorId: operador.id,
    operadorNombre: operador.nombreCompleto,
    registradoEn,
    anterior,
    vigente,
    basicosPendientes: null,
    sensiblesPendientes: null,
  }
}

function revision(registradoEn: string, vigente: PlazosMock, basicos: number, sensibles: number) {
  return {
    id: nuevoId(),
    evento: 'VERIFICACION',
    operadorId: null,
    operadorNombre: null,
    registradoEn,
    anterior: null,
    vigente,
    basicosPendientes: basicos,
    sensiblesPendientes: sensibles,
  } satisfies EventoMock
}

/** La revisión de las 2:00 a. m. más reciente que ya pasó. */
function ultimaRevisionProgramada(ahora: number): number {
  const deHoy = new Date(ahora).setUTCHours(HORA_UTC_DE_LA_REVISION, 0, 0, 0)
  return deHoy <= ahora ? deHoy : deHoy - UN_DIA_MS
}

function aplicar(plazos: PlazosMock, operador: AutorMock, momento: string): PoliticaMock {
  const anterior = politica && {
    diasBasicos: politica.diasBasicos,
    diasSensibles: politica.diasSensibles,
  }
  politica = {
    ...plazos,
    actualizadaPorId: operador.id,
    actualizadaPorNombre: operador.nombreCompleto,
    actualizadaEn: momento,
  }
  historial = [cambio(momento, operador, anterior, plazos), ...historial]
  return politica
}

/** Sin política ni historial, para probar la pantalla antes de definir los plazos. */
export function vaciarRetencionMock(): void {
  politica = null
  historial = []
  yaFallo = false
}

export function reiniciarRetencionMock(): void {
  vaciarRetencionMock()
  const ultima = ultimaRevisionProgramada(Date.now())
  const hace = (dias: number) => new Date(ultima - dias * UN_DIA_MS).toISOString()

  aplicar(PLAZOS_INICIALES, COORDINADORA, hace(26))
  aplicar(PLAZOS_VIGENTES, COORDINADORA, hace(14))
  for (let dias = DIAS_CON_REVISION - 1; dias >= 0; dias -= 1) {
    historial = [revision(hace(dias), PLAZOS_VIGENTES, 6 - Math.ceil(dias / 2), 11), ...historial]
  }
}
reiniciarRetencionMock()

function validarPlazos(cuerpo: Record<string, unknown>): string[] {
  const errores = camposDesconocidos(cuerpo, CAMPOS)
  for (const campo of CAMPOS) {
    const valor = cuerpo[campo]
    if (!Number.isInteger(valor)) {
      errores.push(`${campo} must be an integer number`)
    } else if ((valor as number) < 1) {
      errores.push(`${campo} must not be less than 1`)
    } else if ((valor as number) > MAXIMO_DE_DIAS) {
      errores.push(`${campo} must not be greater than ${MAXIMO_DE_DIAS}`)
    }
  }
  return errores
}

interface UsuarioIdentificado extends AutorMock {
  readonly rol: Rol
}

type Identificar = (autorizacion: string | null) => UsuarioIdentificado | undefined

export function crearHandlersRetencion(identificar: Identificar) {
  function usuarioPermitido(request: Request) {
    const usuario = identificar(request.headers.get('Authorization'))
    if (!usuario) return { rechazo: errorNest(401, 'Unauthorized', 'Unauthorized') }
    if (!ROLES_PERMITIDOS.includes(usuario.rol)) {
      return { rechazo: errorNest(403, 'Forbidden resource', 'Forbidden') }
    }
    return { usuario }
  }

  return [
    http.get('*/retencion', async ({ request }) => {
      if (esCargaDePagina(request)) return
      await demora()
      const { usuario, rechazo } = usuarioPermitido(request)
      if (!usuario) return rechazo
      return HttpResponse.json({ politica, historial: historial.slice(0, MAXIMO_DE_EVENTOS) })
    }),

    http.put('*/retencion', async ({ request }) => {
      await demora()
      const { usuario, rechazo } = usuarioPermitido(request)
      if (!usuario) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = validarPlazos(cuerpo)
      if (errores.length > 0) return solicitudInvalida(errores)

      const { diasBasicos, diasSensibles } = cuerpo as unknown as PlazosMock
      if (diasBasicos === DIAS_BASICOS_QUE_FALLAN_UNA_VEZ && !yaFallo) {
        yaFallo = true
        return errorNest(500, 'Internal server error', 'Internal Server Error')
      }
      const { id, nombreCompleto } = usuario
      return HttpResponse.json(
        aplicar({ diasBasicos, diasSensibles }, { id, nombreCompleto }, new Date().toISOString()),
      )
    }),
  ]
}
