import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { demora } from './demora.ts'
import { esCargaDePagina, texto } from './lecturaDePeticion.ts'
import { nuevoId } from './nuevoId.ts'
import { camposDesconocidos, errorNest, solicitudInvalida } from './respuestasNest.ts'

// Simula el módulo `inventario` del backend (Backend#99) en memoria; al recargar vuelve al inicio.
// Las fechas se cuentan desde hoy, para que siempre haya lotes en cada nivel de vencimiento.

type Identificar = (
  autorizacion: string | null,
) => { readonly id: string; readonly rol: Rol } | undefined

const PUEDEN_CONSULTAR: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO', 'PRESIDENTE_JAC']
const PUEDEN_REGISTRAR: readonly Rol[] = ['COORDINADORA', 'VOLUNTARIO']
const UNIDADES = ['KG', 'G', 'L', 'ML', 'UNIDAD']
const CAMPOS = [
  'nombreInsumo',
  'categoria',
  'cantidadInicial',
  'unidadMedida',
  'fechaRecepcion',
  'fechaVencimiento',
  'codigoLote',
  'donacionOrigenId',
  'nombreDonante',
  'observaciones',
]
const FECHA = /^\d{4}-\d{2}-\d{2}/
const UN_DIA_MS = 86_400_000

export interface LoteMock {
  readonly id: string
  readonly codigoLote: string
  readonly nombreInsumo: string
  readonly categoria: string
  readonly cantidadInicial: number
  readonly cantidadActual: number
  readonly unidadMedida: string
  readonly fechaRecepcion: string
  readonly fechaVencimiento: string
  readonly estado: 'DISPONIBLE' | 'AGOTADO' | 'VENCIDO' | 'BLOQUEADO' | 'DESCARTADO'
  readonly donacionOrigenId: string | null
  readonly nombreDonante: string | null
  readonly observaciones: string | null
  readonly registradoPorId: string
  readonly createdAt: string
  readonly updatedAt: string
}

interface Semilla {
  readonly insumo: string
  readonly categoria: string
  readonly cantidad: number
  readonly restante?: number
  readonly unidad: string
  readonly recibidoHaceDias: number
  readonly venceEnDias: number
  readonly donante?: string
}

const SEMILLAS: readonly Semilla[] = [
  {
    insumo: 'Leche entera',
    categoria: 'Lácteos',
    cantidad: 24,
    unidad: 'L',
    recibidoHaceDias: 9,
    venceEnDias: -2,
    donante: 'Lácteos del Valle',
  },
  {
    insumo: 'Pollo en presas',
    categoria: 'Cárnicos',
    cantidad: 18,
    unidad: 'KG',
    recibidoHaceDias: 2,
    venceEnDias: 1,
    donante: 'Supermercado La Esquina',
  },
  {
    insumo: 'Tomate chonto',
    categoria: 'Frutas y verduras',
    cantidad: 12.5,
    unidad: 'KG',
    recibidoHaceDias: 3,
    venceEnDias: 3,
    donante: 'Fruver El Paisa',
  },
  {
    insumo: 'Pan tajado',
    categoria: 'Granos y cereales',
    cantidad: 30,
    unidad: 'UNIDAD',
    recibidoHaceDias: 1,
    venceEnDias: 6,
    donante: 'Panadería La Espiga',
  },
  {
    insumo: 'Queso campesino',
    categoria: 'Lácteos',
    cantidad: 5,
    unidad: 'KG',
    recibidoHaceDias: 4,
    venceEnDias: 12,
  },
  {
    insumo: 'Avena en hojuelas',
    categoria: 'Granos y cereales',
    cantidad: 10,
    restante: 0,
    unidad: 'KG',
    recibidoHaceDias: 40,
    venceEnDias: 20,
  },
  {
    insumo: 'Lentejas',
    categoria: 'Granos y cereales',
    cantidad: 25,
    unidad: 'KG',
    recibidoHaceDias: 10,
    venceEnDias: 140,
    donante: 'Supermercado La Esquina',
  },
  {
    insumo: 'Atún en lata',
    categoria: 'Enlatados',
    cantidad: 48,
    unidad: 'UNIDAD',
    recibidoHaceDias: 15,
    venceEnDias: 300,
  },
  {
    insumo: 'Aceite de cocina',
    categoria: 'Otros',
    cantidad: 12,
    unidad: 'L',
    recibidoHaceDias: 20,
    venceEnDias: 210,
  },
  {
    insumo: 'Arroz Diana',
    categoria: 'Granos y cereales',
    cantidad: 50,
    unidad: 'KG',
    recibidoHaceDias: 5,
    venceEnDias: 180,
    donante: 'Supermercado La Esquina',
  },
  {
    insumo: 'Jabón de loza',
    categoria: 'Aseo',
    cantidad: 20,
    unidad: 'UNIDAD',
    recibidoHaceDias: 30,
    venceEnDias: 500,
  },
]

let lotes: LoteMock[] = []

function desplazar(fecha: string, dias: number): string {
  return new Date(Date.parse(fecha) + dias * UN_DIA_MS).toISOString().slice(0, 10)
}

/** Como lo devuelve el backend: la fecha de calendario a la medianoche UTC. */
function conHora(fecha: string): string {
  return `${fecha}T00:00:00.000Z`
}

// Como el backend desde RF-09: el lote vencido queda BLOQUEADO, no VENCIDO.
function estadoSegun(cantidadActual: number, fechaVencimiento: string): LoteMock['estado'] {
  if (cantidadActual <= 0) return 'AGOTADO'
  return fechaVencimiento.slice(0, 10) < fechaDeHoy() ? 'BLOQUEADO' : 'DISPONIBLE'
}

function siguienteCodigo(insumo: string, fechaRecepcion: string): string {
  const anio = fechaRecepcion.slice(0, 4)
  const prefijo =
    insumo
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-zA-Z0-9]/g, '')
      .toUpperCase()
      .slice(0, 4) || 'INSU'
  const patron = `LOT-${anio}-${prefijo}-`
  const consecutivo = lotes.filter((lote) => lote.codigoLote.startsWith(patron)).length + 1
  return `${patron}${String(consecutivo).padStart(4, '0')}`
}

function desdeSemilla(semilla: Semilla): LoteMock {
  const hoy = fechaDeHoy()
  const fechaRecepcion = conHora(desplazar(hoy, -semilla.recibidoHaceDias))
  const fechaVencimiento = conHora(desplazar(hoy, semilla.venceEnDias))
  const cantidadActual = semilla.restante ?? semilla.cantidad
  const creado = `${fechaRecepcion.slice(0, 10)}T15:00:00.000Z`
  return {
    id: nuevoId(),
    codigoLote: siguienteCodigo(semilla.insumo, fechaRecepcion),
    nombreInsumo: semilla.insumo,
    categoria: semilla.categoria,
    cantidadInicial: semilla.cantidad,
    cantidadActual,
    unidadMedida: semilla.unidad,
    fechaRecepcion,
    fechaVencimiento,
    estado: estadoSegun(cantidadActual, fechaVencimiento),
    donacionOrigenId: null,
    nombreDonante: semilla.donante ?? null,
    observaciones: null,
    registradoPorId: 'mock-1',
    createdAt: creado,
    updatedAt: creado,
  }
}

export function reiniciarInventarioMock(): void {
  lotes = []
  // Uno por uno: el código de cada lote cuenta los que ya existen.
  for (const semilla of SEMILLAS) lotes.push(desdeSemilla(semilla))
}

export function loteMock(id: string): LoteMock | undefined {
  return lotes.find((lote) => lote.id === id)
}

/** Los lotes como están ahora, para que el mock de avisos los revise como lo hace el backend. */
export function lotesMock(): readonly LoteMock[] {
  return lotes
}

export function loteMockPorInsumo(insumo: string): LoteMock | undefined {
  return lotes.find((lote) => lote.nombreInsumo === insumo)
}

// Un lote que se descarta completo queda DESCARTADO, no AGOTADO.
export function descontarDeLoteMock(id: string, cantidad: number): void {
  lotes = lotes.map((lote) => {
    if (lote.id !== id) return lote
    const cantidadActual = Math.round((lote.cantidadActual - cantidad) * 100) / 100
    return {
      ...lote,
      cantidadActual,
      estado: cantidadActual <= 0 ? 'DESCARTADO' : lote.estado,
      updatedAt: new Date().toISOString(),
    }
  })
}

function erroresDeRegistro(cuerpo: Record<string, unknown>): string[] {
  const errores = camposDesconocidos(cuerpo, CAMPOS)
  if (texto(cuerpo.nombreInsumo).length < 2) {
    errores.push('nombreInsumo must be longer than or equal to 2 characters')
  }
  if (texto(cuerpo.categoria) === '') errores.push('categoria should not be empty')
  const cantidad = cuerpo.cantidadInicial
  if (typeof cantidad !== 'number' || !Number.isFinite(cantidad) || cantidad <= 0) {
    errores.push('cantidadInicial must be a positive number')
  }
  if (!UNIDADES.includes(texto(cuerpo.unidadMedida))) {
    errores.push(`unidadMedida must be one of the following values: ${UNIDADES.join(', ')}`)
  }
  for (const campo of ['fechaRecepcion', 'fechaVencimiento']) {
    const fecha = texto(cuerpo[campo])
    if (!FECHA.test(fecha) || Number.isNaN(Date.parse(fecha))) {
      errores.push(`${campo} must be a Date instance`)
    }
  }
  return errores
}

function numero(valor: string | null, porDefecto: number): number {
  const leido = Number(valor ?? porDefecto)
  return Number.isInteger(leido) && leido > 0 ? leido : porDefecto
}

function filtrar(parametros: URLSearchParams): LoteMock[] {
  const nombre = (parametros.get('nombreInsumo') ?? '').toLowerCase()
  const categoria = parametros.get('categoria')?.toLowerCase()
  const estado = parametros.get('estado')
  const dias = parametros.get('proximoAVencerDias')
  const hoy = fechaDeHoy()
  const limite = dias === null ? null : desplazar(hoy, Number(dias))

  return lotes
    .filter((lote) => lote.nombreInsumo.toLowerCase().includes(nombre))
    .filter((lote) => categoria === undefined || lote.categoria.toLowerCase() === categoria)
    .filter((lote) => estado === null || lote.estado === estado)
    .filter((lote) => {
      if (limite === null) return true
      const vence = lote.fechaVencimiento.slice(0, 10)
      return vence >= hoy && vence <= limite
    })
    .toSorted(
      (a, b) =>
        a.fechaVencimiento.localeCompare(b.fechaVencimiento) ||
        a.fechaRecepcion.localeCompare(b.fechaRecepcion),
    )
}

export function crearHandlersInventario(identificar: Identificar) {
  reiniciarInventarioMock()

  function rechazoDeAcceso(request: Request, permitidos: readonly Rol[]) {
    const usuario = identificar(request.headers.get('Authorization'))
    if (!usuario) return errorNest(401, 'Unauthorized', 'Unauthorized')
    if (!permitidos.includes(usuario.rol)) return errorNest(403, 'Forbidden resource', 'Forbidden')
    return null
  }

  return [
    http.get('*/inventario/lotes', async ({ request }) => {
      if (esCargaDePagina(request)) return
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_CONSULTAR)
      if (rechazo) return rechazo

      const parametros = new URL(request.url).searchParams
      const pagina = numero(parametros.get('page'), 1)
      const limite = numero(parametros.get('limit'), 10)
      const filtrados = filtrar(parametros)

      return HttpResponse.json({
        data: filtrados.slice((pagina - 1) * limite, pagina * limite),
        total: filtrados.length,
        page: pagina,
        limit: limite,
        totalPages: Math.ceil(filtrados.length / limite) || 1,
      })
    }),

    http.post('*/inventario/lotes', async ({ request }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request, PUEDEN_REGISTRAR)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = erroresDeRegistro(cuerpo)
      if (errores.length > 0) return solicitudInvalida(errores)

      const fechaRecepcion = conHora(texto(cuerpo.fechaRecepcion).slice(0, 10))
      const fechaVencimiento = conHora(texto(cuerpo.fechaVencimiento).slice(0, 10))
      if (fechaVencimiento <= fechaRecepcion) {
        return solicitudInvalida(
          'La fecha de vencimiento debe ser posterior a la fecha de recepción',
        )
      }

      const insumo = texto(cuerpo.nombreInsumo)
      const codigo = texto(cuerpo.codigoLote)
      if (codigo !== '' && lotes.some((lote) => lote.codigoLote === codigo)) {
        return errorNest(409, `Ya existe un lote registrado con el código "${codigo}"`, 'Conflict')
      }

      const cantidad = cuerpo.cantidadInicial as number
      const ahora = new Date().toISOString()
      const nuevo: LoteMock = {
        id: nuevoId(),
        codigoLote: codigo || siguienteCodigo(insumo, fechaRecepcion),
        nombreInsumo: insumo,
        categoria: texto(cuerpo.categoria),
        cantidadInicial: cantidad,
        cantidadActual: cantidad,
        unidadMedida: texto(cuerpo.unidadMedida),
        fechaRecepcion,
        fechaVencimiento,
        estado: estadoSegun(cantidad, fechaVencimiento),
        donacionOrigenId: texto(cuerpo.donacionOrigenId) || null,
        nombreDonante: texto(cuerpo.nombreDonante) || null,
        observaciones: texto(cuerpo.observaciones) || null,
        registradoPorId: identificar(request.headers.get('Authorization'))?.id ?? 'sistema',
        createdAt: ahora,
        updatedAt: ahora,
      }
      lotes = [...lotes, nuevo]
      return HttpResponse.json(nuevo, { status: 201 })
    }),
  ]
}
