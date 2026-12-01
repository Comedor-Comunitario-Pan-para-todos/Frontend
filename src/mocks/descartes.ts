import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import {
  esMotivoDeDescarte,
  type MotivoDeDescarte,
} from '@/modules/descartes/domain/motivoDeDescarte.ts'
import { LARGO_MAXIMO_EVALUADO_POR } from '@/modules/descartes/domain/reglasDeDescarte.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import type { AutorMock } from './autorMock.ts'
import { coordinadorasActivasMock } from './cuentas.ts'
import { demora } from './demora.ts'
import { descontarDeLoteMock, loteMock, loteMockPorInsumo } from './inventario.ts'
import { esCargaDePagina, texto } from './lecturaDePeticion.ts'
import { nuevoId } from './nuevoId.ts'
import { camposDesconocidos, errorNest, solicitudInvalida } from './respuestasNest.ts'

// Simula el módulo `descartes` que se le propuso al backend (Backend#36), en memoria.

type Identificar = (autorizacion: string | null) => (AutorMock & { readonly rol: Rol }) | undefined

const PUEDEN_REGISTRAR: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO']
const PUEDEN_VER: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO', 'PRESIDENTE_JAC']
const CAMPOS = ['loteId', 'cantidad', 'motivo', 'evaluadoPor', 'autorizadoPorUsuarioId']
const UN_DIA_MS = 86_400_000

interface DescarteMock {
  readonly id: string
  readonly loteId: string
  readonly cantidad: number
  readonly motivo: MotivoDeDescarte
  readonly evaluadoPor: string | null
  readonly autorizadoPorUsuario: AutorMock
  readonly registradoPorUsuario: AutorMock
  readonly fechaHora: string
}

interface Semilla {
  readonly insumo: string
  readonly cantidad: number
  readonly motivo: MotivoDeDescarte
  readonly evaluadoPor: string | null
  readonly haceDias: number
}

const SEMILLAS: readonly Semilla[] = [
  {
    insumo: 'Leche entera',
    cantidad: 6,
    motivo: 'VENCIMIENTO_FECHA',
    evaluadoPor: 'Don Jairo, cocinero',
    haceDias: 1,
  },
  {
    insumo: 'Tomate chonto',
    cantidad: 1.5,
    motivo: 'DESCOMPOSICION_FISICA',
    evaluadoPor: null,
    haceDias: 3,
  },
  {
    insumo: 'Atún en lata',
    cantidad: 2,
    motivo: 'ROTURA_EMPAQUE',
    evaluadoPor: 'Voluntaria de bodega',
    haceDias: 12,
  },
]

let descartes: DescarteMock[] = []
let sembrados = false

export function reiniciarDescartesMock(): void {
  descartes = []
  sembrados = false
}

function sembrar(): void {
  if (sembrados) return
  sembrados = true
  const [coordinadora] = coordinadorasActivasMock()
  if (!coordinadora) return
  const autor = { id: coordinadora.id, nombreCompleto: coordinadora.nombreCompleto }

  for (const semilla of SEMILLAS) {
    const lote = loteMockPorInsumo(semilla.insumo)
    if (!lote) continue
    descartes.push({
      id: nuevoId(),
      loteId: lote.id,
      cantidad: semilla.cantidad,
      motivo: semilla.motivo,
      evaluadoPor: semilla.evaluadoPor,
      autorizadoPorUsuario: autor,
      registradoPorUsuario: autor,
      fechaHora: new Date(Date.now() - semilla.haceDias * UN_DIA_MS).toISOString(),
    })
  }
}

export function descartesMockDelMes(periodo: string) {
  sembrar()
  return descartes
    .filter(({ fechaHora }) => fechaDeHoy(new Date(fechaHora)).startsWith(periodo))
    .flatMap(({ loteId, cantidad }) => {
      const lote = loteMock(loteId)
      return lote ? [{ unidadMedida: lote.unidadMedida, cantidad }] : []
    })
}

function enRespuesta({ loteId, ...descarte }: DescarteMock) {
  const lote = loteMock(loteId)
  return {
    ...descarte,
    lote: lote && {
      id: lote.id,
      codigoLote: lote.codigoLote,
      nombreInsumo: lote.nombreInsumo,
      unidadMedida: lote.unidadMedida,
    },
  }
}

function erroresDeRegistro(cuerpo: Record<string, unknown>): string[] {
  const errores = camposDesconocidos(cuerpo, CAMPOS)
  if (texto(cuerpo.loteId) === '') errores.push('El loteId es obligatorio')
  const cantidad = cuerpo.cantidad
  if (typeof cantidad !== 'number' || !Number.isFinite(cantidad) || cantidad <= 0) {
    errores.push('La cantidad debe ser un número positivo')
  }
  if (!esMotivoDeDescarte(texto(cuerpo.motivo))) errores.push('El motivo no es válido')
  if (texto(cuerpo.evaluadoPor).length > LARGO_MAXIMO_EVALUADO_POR) {
    errores.push(`evaluadoPor no puede superar los ${LARGO_MAXIMO_EVALUADO_POR} caracteres`)
  }
  if (texto(cuerpo.autorizadoPorUsuarioId) === '') {
    errores.push('El autorizadoPorUsuarioId es obligatorio')
  }
  return errores
}

function numero(valor: string | null, porDefecto: number): number {
  const leido = Number(valor ?? porDefecto)
  return Number.isInteger(leido) && leido > 0 ? leido : porDefecto
}

// `desde` y `hasta` cubren los días completos en hora de Colombia.
function filtrar(parametros: URLSearchParams): DescarteMock[] {
  const motivo = parametros.get('motivo')
  const desde = parametros.get('desde') ?? ''
  const hasta = parametros.get('hasta') ?? '9999-12-31'

  return descartes
    .filter((descarte) => motivo === null || descarte.motivo === motivo)
    .filter((descarte) => {
      const dia = fechaDeHoy(new Date(descarte.fechaHora))
      return dia >= desde && dia <= hasta
    })
    .toSorted((a, b) => b.fechaHora.localeCompare(a.fechaHora))
}

export function crearHandlersDescartes(identificar: Identificar) {
  function rechazoDeAcceso(request: Request, roles: readonly Rol[]) {
    const usuario = identificar(request.headers.get('Authorization'))
    if (!usuario) return errorNest(401, 'Unauthorized', 'Unauthorized')
    if (!roles.includes(usuario.rol)) return errorNest(403, 'Forbidden resource', 'Forbidden')
    sembrar()
    return null
  }

  return [
    http.get('*/descartes', async ({ request }) => {
      if (esCargaDePagina(request)) return
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_VER)
      if (rechazo) return rechazo

      const parametros = new URL(request.url).searchParams
      const pagina = numero(parametros.get('page'), 1)
      const limite = numero(parametros.get('limit'), 10)
      const filtrados = filtrar(parametros)

      return HttpResponse.json({
        data: filtrados.slice((pagina - 1) * limite, pagina * limite).map(enRespuesta),
        total: filtrados.length,
        page: pagina,
        limit: limite,
        totalPages: Math.ceil(filtrados.length / limite) || 1,
      })
    }),

    http.post('*/descartes', async ({ request }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_REGISTRAR)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = erroresDeRegistro(cuerpo)
      if (errores.length > 0) return solicitudInvalida(errores)

      const lote = loteMock(texto(cuerpo.loteId))
      if (!lote) return errorNest(404, 'El lote no existe', 'Not Found')
      const autorizador = coordinadorasActivasMock().find(
        ({ id }) => id === cuerpo.autorizadoPorUsuarioId,
      )
      if (!autorizador) {
        return solicitudInvalida('El usuario autorizador debe tener rol de COORDINADORA')
      }
      const cantidad = cuerpo.cantidad as number
      if (cantidad > lote.cantidadActual) {
        return errorNest(
          409,
          `La cantidad a descartar supera la existencia del lote (${lote.cantidadActual})`,
          'Conflict',
        )
      }

      const registrador = identificar(request.headers.get('Authorization'))
      const guardado: DescarteMock = {
        id: nuevoId(),
        loteId: lote.id,
        cantidad,
        motivo: texto(cuerpo.motivo) as MotivoDeDescarte,
        evaluadoPor: texto(cuerpo.evaluadoPor) || null,
        autorizadoPorUsuario: { id: autorizador.id, nombreCompleto: autorizador.nombreCompleto },
        registradoPorUsuario: {
          id: registrador?.id ?? 'sistema',
          nombreCompleto: registrador?.nombreCompleto ?? 'Sistema',
        },
        fechaHora: new Date().toISOString(),
      }
      descontarDeLoteMock(lote.id, cantidad)
      descartes = [guardado, ...descartes]
      return HttpResponse.json(enRespuesta(guardado), { status: 201 })
    }),
  ]
}
