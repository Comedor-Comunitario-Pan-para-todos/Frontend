import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import type { TipoDeEquipo } from '@/modules/cadenaFrio/domain/tipoDeEquipo.ts'
import type { AutorMock } from './autorMock.ts'
import { demora } from './demora.ts'
import { esCargaDePagina, esUuid, texto } from './lecturaDePeticion.ts'
import { nuevoId } from './nuevoId.ts'
import { camposDesconocidos, errorNest, solicitudInvalida } from './respuestasNest.ts'

// Simula el módulo `cadena-frio` del backend (Backend#86), en memoria.

type Identificar = (autorizacion: string | null) => (AutorMock & { readonly rol: Rol }) | undefined

const PUEDEN_VER: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO']
const PUEDEN_REPORTAR: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO']
const CAMPOS = [
  'equipoId',
  'temperaturaObservada',
  'minutosTranscurridos',
  'insumosAfectados',
  'accionCorrectiva',
]
const MAXIMO_DE_MINUTOS = 2_147_483_647

interface EquipoMock {
  readonly id: string
  readonly nombre: string
  readonly tipo: TipoDeEquipo
  readonly activo: boolean
}

interface IncidenteMock {
  readonly id: string
  readonly equipoId: string
  readonly temperaturaObservada: number
  readonly minutosTranscurridos: number
  readonly insumosAfectados: readonly string[]
  readonly accionCorrectiva: string
  readonly reportadoPorId: string
  readonly registradoEn: string
}

export const EQUIPOS_MOCK: readonly EquipoMock[] = [
  {
    id: '3b0f6a52-1c4e-4f7a-9d2b-000000000001',
    nombre: 'Nevera de la cocina',
    tipo: 'NEVERA',
    activo: true,
  },
  {
    id: '3b0f6a52-1c4e-4f7a-9d2b-000000000002',
    nombre: 'Congelador horizontal',
    tipo: 'CONGELADOR',
    activo: true,
  },
  {
    id: '3b0f6a52-1c4e-4f7a-9d2b-000000000003',
    nombre: 'Nevera de bebidas',
    tipo: 'NEVERA',
    activo: true,
  },
  {
    id: '3b0f6a52-1c4e-4f7a-9d2b-000000000004',
    nombre: 'Nevera vieja de la bodega',
    tipo: 'NEVERA',
    activo: false,
  },
]

let incidentes: IncidenteMock[] = []

export function reiniciarCadenaFrioMock(): void {
  incidentes = []
}

function erroresDeInsumos(insumos: unknown): string[] {
  if (!Array.isArray(insumos)) return ['insumosAfectados must be an array']
  const errores: string[] = []
  if (insumos.length > 100) errores.push('insumosAfectados must contain no more than 100 elements')
  if (insumos.some((insumo) => typeof insumo !== 'string' || insumo === '')) {
    errores.push('each value in insumosAfectados should not be empty')
  }
  if (insumos.some((insumo) => typeof insumo === 'string' && insumo.length > 255)) {
    errores.push('each value in insumosAfectados must be shorter than or equal to 255 characters')
  }
  return errores
}

function erroresDeReporte(cuerpo: Record<string, unknown>): string[] {
  const errores = camposDesconocidos(cuerpo, CAMPOS)
  if (!esUuid(texto(cuerpo.equipoId))) errores.push('equipoId must be a UUID')
  const temperatura = cuerpo.temperaturaObservada
  if (typeof temperatura !== 'number' || !Number.isFinite(temperatura)) {
    errores.push('temperaturaObservada must be a number')
  }
  const minutos = cuerpo.minutosTranscurridos
  if (
    !Number.isInteger(minutos) ||
    (minutos as number) < 0 ||
    (minutos as number) > MAXIMO_DE_MINUTOS
  ) {
    errores.push('minutosTranscurridos must be an integer between 0 and 2147483647')
  }
  errores.push(...erroresDeInsumos(cuerpo.insumosAfectados))
  const accion = texto(cuerpo.accionCorrectiva)
  if (accion === '') errores.push('accionCorrectiva should not be empty')
  if (accion.length > 1000) {
    errores.push('accionCorrectiva must be shorter than or equal to 1000 characters')
  }
  return errores
}

export function crearHandlersCadenaFrio(identificar: Identificar) {
  function rechazoDeAcceso(request: Request, roles: readonly Rol[]) {
    const usuario = identificar(request.headers.get('Authorization'))
    if (!usuario) return errorNest(401, 'Unauthorized', 'Unauthorized')
    if (!roles.includes(usuario.rol)) return errorNest(403, 'Forbidden resource', 'Forbidden')
    return null
  }

  return [
    http.get('*/equipos-refrigeracion', async ({ request }) => {
      if (esCargaDePagina(request)) return
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_VER)
      if (rechazo) return rechazo
      return HttpResponse.json(EQUIPOS_MOCK.toSorted((a, b) => a.nombre.localeCompare(b.nombre)))
    }),

    http.post('*/incidentes-cadena-frio', async ({ request }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_REPORTAR)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = erroresDeReporte(cuerpo)
      if (errores.length > 0) return solicitudInvalida(errores)

      const equipo = EQUIPOS_MOCK.find(({ id, activo }) => id === cuerpo.equipoId && activo)
      if (!equipo) {
        return errorNest(404, 'El equipo de refrigeración no existe o está inactivo', 'Not Found')
      }

      const guardado: IncidenteMock = {
        id: nuevoId(),
        equipoId: equipo.id,
        temperaturaObservada: cuerpo.temperaturaObservada as number,
        minutosTranscurridos: cuerpo.minutosTranscurridos as number,
        insumosAfectados: cuerpo.insumosAfectados as string[],
        accionCorrectiva: texto(cuerpo.accionCorrectiva),
        reportadoPorId: identificar(request.headers.get('Authorization'))?.id ?? 'sistema',
        registradoEn: new Date().toISOString(),
      }
      incidentes = [guardado, ...incidentes]
      return HttpResponse.json(guardado, { status: 201 })
    }),
  ]
}
