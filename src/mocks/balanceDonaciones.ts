import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { demora } from './demora.ts'
import { descartesMockDelMes } from './descartes.ts'
import { esCargaDePagina } from './lecturaDePeticion.ts'
import { errorNest, solicitudInvalida } from './respuestasNest.ts'

// Simula `GET /reportes/trazabilidad` como está en el PR Backend#110 (todavía sin fusionar).
// * Lo recibido y lo usado se inventan con una regla fija por mes; lo descartado sale del
//   mock de descartes, igual que en el informe de gestión.
// * Hay movimiento del mes actual hasta seis meses atrás; los meses anteriores salen vacíos.
// * Al Donante el servidor le manda lo usado y lo descartado en 0 y solo tiene donaciones
//   de uno a cinco meses atrás: el mes actual le sale vacío.
// * El mes de hace dos meses responde 500 las tres primeras veces: la app reintenta sola dos
//   veces, así que se ve el error y «Reintentar» ya trae el balance.

const PUEDEN_VER: readonly Rol[] = ['COORDINADORA', 'PRESIDENTE_JAC', 'DONANTE']
const PERIODO = /^[1-9]\d{3}-(0[1-9]|1[0-2])$/
const MESES_CON_MOVIMIENTO = 6

type Identificar = (autorizacion: string | null) => { readonly rol: Rol } | undefined

interface Fila {
  unidadMedida: string
  recibido: number
  usado: number
  descartado: number
}

const FALLOS_SEGUIDOS = 3
const fallos = new Map<string, number>()

export function reiniciarBalanceMock() {
  fallos.clear()
}

function mesesAtras(periodo: string, hoy: string): number {
  const [anio = 0, mes = 0] = periodo.split('-').map(Number)
  const [anioHoy = 0, mesHoy = 0] = hoy.split('-').map(Number)
  return anioHoy * 12 + mesHoy - (anio * 12 + mes)
}

function redondear(valor: number): number {
  return Math.round(valor * 10) / 10
}

function filaDe(filas: Map<string, Fila>, unidadMedida: string): Fila {
  const fila = filas.get(unidadMedida) ?? { unidadMedida, recibido: 0, usado: 0, descartado: 0 }
  filas.set(unidadMedida, fila)
  return fila
}

function balanceDelComedor(periodo: string, atras: number) {
  const filas = new Map<string, Fila>()
  let donaciones = 0
  let usos = 0
  if (atras <= MESES_CON_MOVIMIENTO) {
    const mes = Number(periodo.slice(5))
    donaciones = 8 + ((mes * 5) % 9)
    usos = 30 + ((mes * 11) % 25)
    Object.assign(filaDe(filas, 'KG'), {
      recibido: redondear(620 + ((mes * 37) % 260) + 0.5),
      usado: 540 + ((mes * 23) % 180),
    })
    Object.assign(filaDe(filas, 'L'), { recibido: 90 + ((mes * 7) % 40), usado: 80 + (mes % 12) })
    Object.assign(filaDe(filas, 'UNIDAD'), {
      recibido: 300 + ((mes * 13) % 90),
      usado: 260 + ((mes * 17) % 70),
    })
  }
  const descartes = descartesMockDelMes(periodo)
  for (const { unidadMedida, cantidad } of descartes) {
    const fila = filaDe(filas, unidadMedida)
    fila.descartado = redondear(fila.descartado + cantidad)
  }
  return {
    alcance: 'GLOBAL',
    totalDonacionesRecibidas: donaciones,
    pesoTotalRecibidoKg: filas.get('KG')?.recibido ?? 0,
    totalMovimientosUso: usos,
    totalDescartesRegistrados: descartes.length,
    resumenPorUnidad: [...filas.values()].toSorted((a, b) =>
      a.unidadMedida.localeCompare(b.unidadMedida),
    ),
  }
}

function balanceDelDonante(periodo: string, atras: number) {
  const conDonaciones = atras >= 1 && atras <= 5
  const mes = Number(periodo.slice(5))
  const kilos = conDonaciones ? 60 + ((mes * 19) % 90) : 0
  const unidades = conDonaciones ? 24 + ((mes * 5) % 30) : 0
  const resumenPorUnidad = conDonaciones
    ? [
        { unidadMedida: 'KG', recibido: kilos, usado: 0, descartado: 0 },
        { unidadMedida: 'UNIDAD', recibido: unidades, usado: 0, descartado: 0 },
      ]
    : []
  return {
    alcance: 'PROPIO_DONANTE',
    totalDonacionesRecibidas: conDonaciones ? 1 + (mes % 3) : 0,
    pesoTotalRecibidoKg: kilos,
    totalMovimientosUso: 0,
    totalDescartesRegistrados: 0,
    resumenPorUnidad,
  }
}

export function crearHandlersBalanceDonaciones(identificar: Identificar) {
  return [
    http.get('*/reportes/trazabilidad', async ({ request }) => {
      if (esCargaDePagina(request)) return
      await demora()
      const usuario = identificar(request.headers.get('Authorization'))
      if (!usuario) return errorNest(401, 'Unauthorized', 'Unauthorized')
      if (!PUEDEN_VER.includes(usuario.rol)) {
        return errorNest(403, 'Forbidden resource', 'Forbidden')
      }

      const periodo = new URL(request.url).searchParams.get('periodo') ?? ''
      if (!PERIODO.test(periodo)) {
        return solicitudInvalida(`periodo must match ${PERIODO.source} regular expression`)
      }

      const atras = mesesAtras(periodo, fechaDeHoy())
      const fallosDelMes = fallos.get(periodo) ?? 0
      if (atras === 2 && fallosDelMes < FALLOS_SEGUIDOS) {
        fallos.set(periodo, fallosDelMes + 1)
        return errorNest(500, 'Internal server error', 'Internal Server Error')
      }

      const balance =
        usuario.rol === 'DONANTE'
          ? balanceDelDonante(periodo, atras)
          : balanceDelComedor(periodo, atras)
      return HttpResponse.json({ periodo, ...balance })
    }),
  ]
}
