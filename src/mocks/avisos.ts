import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { demora } from './demora.ts'
import { esCargaDePagina } from './lecturaDePeticion.ts'
import { lotesMock, type LoteMock } from './inventario.ts'
import { nuevoId } from './nuevoId.ts'
import { errorNest } from './respuestasNest.ts'

// Simula el módulo `alertas-caducidad` del backend (Backend#106) en memoria; al recargar vuelve al
// inicio. El backend revisa los lotes cada 12 horas; aquí se revisan en cada consulta, así un lote
// recién registrado que vence pronto aparece de una vez.

type Identificar = (
  autorizacion: string | null,
) => { readonly id: string; readonly rol: Rol } | undefined

type TipoMock = 'PROXIMO_A_VENCER' | 'LOTE_BLOQUEADO'

const PUEDEN_CONSULTAR: readonly Rol[] = ['COORDINADORA']
const DIAS_DE_AVISO = 7
const UN_DIA_MS = 86_400_000

/** Marcar este lote como leído falla una vez con 500, para probar el error. */
export const INSUMO_QUE_FALLA_UNA_VEZ = 'Pan tajado'

interface AvisoMock {
  readonly id: string
  readonly loteId: string
  readonly codigoLote: string
  readonly nombreInsumo: string
  readonly tipo: TipoMock
  readonly mensaje: string
  readonly fechaVencimiento: string
  readonly diasRestantes: number
  readonly rolDestino: 'COORDINADORA'
  readonly leida: boolean
  readonly leidaPorId: string | null
  readonly leidaEn: string | null
  readonly createdAt: string
  readonly updatedAt: string
}

let avisos: AvisoMock[] = []
let yaFallo = false

function diasPara(fechaVencimiento: string): number {
  return Math.round(
    (Date.parse(fechaVencimiento.slice(0, 10)) - Date.parse(fechaDeHoy())) / UN_DIA_MS,
  )
}

function mensajeDe(lote: LoteMock, tipo: TipoMock, dias: number): string {
  return tipo === 'LOTE_BLOQUEADO'
    ? `El lote ${lote.codigoLote} (${lote.nombreInsumo}) alcanzó su fecha límite de caducidad y fue BLOQUEADO automáticamente. Se requiere revisión humana para decidir su descarte.`
    : `Alerta preventiva: el lote ${lote.codigoLote} (${lote.nombreInsumo}) vence en ${dias} día(s). Priorizar su uso (FEFO) o evaluar descarte.`
}

// Como el backend: un solo aviso por lote y tipo, aunque ya esté leído.
function crearSiNoExiste(lote: LoteMock, tipo: TipoMock, dias: number): void {
  if (avisos.some((aviso) => aviso.loteId === lote.id && aviso.tipo === tipo)) return
  const ahora = new Date().toISOString()
  avisos = [
    ...avisos,
    {
      id: nuevoId(),
      loteId: lote.id,
      codigoLote: lote.codigoLote,
      nombreInsumo: lote.nombreInsumo,
      tipo,
      mensaje: mensajeDe(lote, tipo, dias),
      fechaVencimiento: lote.fechaVencimiento,
      diasRestantes: tipo === 'LOTE_BLOQUEADO' ? 0 : dias,
      rolDestino: 'COORDINADORA',
      leida: false,
      leidaPorId: null,
      leidaEn: null,
      createdAt: ahora,
      updatedAt: ahora,
    },
  ]
}

function revisarLotes({ conAvisosViejos = false } = {}): void {
  for (const lote of lotesMock()) {
    if (lote.estado === 'AGOTADO' || lote.estado === 'DESCARTADO') continue
    const dias = diasPara(lote.fechaVencimiento)
    if (dias < 0) {
      // Al empezar, el lote ya vencido también tiene el aviso que recibió cuando iba a vencer.
      if (conAvisosViejos) crearSiNoExiste(lote, 'PROXIMO_A_VENCER', DIAS_DE_AVISO)
      crearSiNoExiste(lote, 'LOTE_BLOQUEADO', 0)
    } else if (dias <= DIAS_DE_AVISO) {
      crearSiNoExiste(lote, 'PROXIMO_A_VENCER', dias)
    }
  }
}

export function reiniciarAvisosMock(): void {
  avisos = []
  yaFallo = false
  revisarLotes({ conAvisosViejos: true })
}

function numero(valor: string | null, porDefecto: number): number {
  const leido = Number(valor ?? porDefecto)
  return Number.isInteger(leido) && leido > 0 ? leido : porDefecto
}

export function crearHandlersAvisos(identificar: Identificar) {
  reiniciarAvisosMock()

  function rechazoDeAcceso(request: Request) {
    const usuario = identificar(request.headers.get('Authorization'))
    if (!usuario) return errorNest(401, 'Unauthorized', 'Unauthorized')
    if (!PUEDEN_CONSULTAR.includes(usuario.rol)) {
      return errorNest(403, 'Forbidden resource', 'Forbidden')
    }
    return null
  }

  return [
    http.get('*/notificaciones', async ({ request }) => {
      if (esCargaDePagina(request)) return
      await demora()
      const rechazo = rechazoDeAcceso(request)
      if (rechazo) return rechazo

      revisarLotes()
      const parametros = new URL(request.url).searchParams
      const leida = parametros.get('leida')
      const tipo = parametros.get('tipo')
      const pagina = numero(parametros.get('page'), 1)
      const limite = numero(parametros.get('limit'), 10)
      const filtrados = avisos
        .filter((aviso) => leida === null || String(aviso.leida) === leida)
        .filter((aviso) => tipo === null || aviso.tipo === tipo)
        .toReversed()

      return HttpResponse.json({
        data: filtrados.slice((pagina - 1) * limite, pagina * limite),
        total: filtrados.length,
        page: pagina,
        limit: limite,
        totalPages: Math.ceil(filtrados.length / limite),
      })
    }),

    http.patch('*/notificaciones/:id/leida', async ({ request, params }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request)
      if (rechazo) return rechazo

      const aviso = avisos.find(({ id }) => id === params.id)
      if (!aviso) {
        return errorNest(
          404,
          `No se encontró la notificación con ID "${String(params.id)}"`,
          'Not Found',
        )
      }
      if (aviso.nombreInsumo === INSUMO_QUE_FALLA_UNA_VEZ && !yaFallo) {
        yaFallo = true
        return errorNest(500, 'Internal server error', 'Internal Server Error')
      }

      const ahora = new Date().toISOString()
      const leido: AvisoMock = aviso.leida
        ? aviso
        : {
            ...aviso,
            leida: true,
            leidaPorId: identificar(request.headers.get('Authorization'))?.id ?? 'sistema',
            leidaEn: ahora,
            updatedAt: ahora,
          }
      avisos = avisos.map((otro) => (otro.id === aviso.id ? leido : otro))
      return HttpResponse.json(leido)
    }),
  ]
}
