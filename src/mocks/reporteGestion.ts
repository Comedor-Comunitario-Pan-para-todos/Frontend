import { http, HttpResponse } from 'msw'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { demora } from './demora.ts'
import { descartesMockDelMes } from './descartes.ts'
import { esCargaDePagina } from './lecturaDePeticion.ts'
import { errorNest, solicitudInvalida } from './respuestasNest.ts'
import { cantidadDeTurnosMock } from './turnos.ts'

// Simula `GET /reportes/gestion` como está en el backend (Backend#98).
// Los días pasados se inventan con una regla fija: el comedor atiende martes, jueves y sábado.
// Hoy cuenta los turnos del mock de turnos, todavía sin atender.

const PUEDEN_VER: readonly Rol[] = ['COORDINADORA', 'PRESIDENTE_JAC']
const PERIODO = /^[1-9]\d{3}-(0[1-9]|1[0-2])$/
const DIAS_DE_ATENCION: ReadonlySet<number> = new Set([2, 4, 6])
const UN_DIA_MS = 86_400_000

type Identificar = (autorizacion: string | null) => { readonly rol: Rol } | undefined

interface Asistencia {
  readonly fecha: string
  readonly turnosEmitidos: number
  readonly turnosAtendidos: number
}

function diasDelMes(periodo: string): string[] {
  const dias: string[] = []
  for (
    let momento = Date.parse(`${periodo}-01T00:00:00.000Z`);
    new Date(momento).toISOString().startsWith(periodo);
    momento += UN_DIA_MS
  ) {
    dias.push(new Date(momento).toISOString().slice(0, 10))
  }
  return dias
}

function asistenciaDe(fecha: string, hoy: string): Asistencia | null {
  if (fecha > hoy) return null
  if (fecha === hoy) {
    const emitidos = cantidadDeTurnosMock(fecha)
    return emitidos > 0 ? { fecha, turnosEmitidos: emitidos, turnosAtendidos: 0 } : null
  }
  if (!DIAS_DE_ATENCION.has(new Date(`${fecha}T00:00:00.000Z`).getUTCDay())) return null
  const dia = Number(fecha.slice(8))
  const emitidos = 38 + ((dia * 7) % 15)
  return { fecha, turnosEmitidos: emitidos, turnosAtendidos: emitidos - (dia % 4) }
}

function descartesPorUnidad(periodo: string) {
  const porUnidad = new Map<string, { cantidad: number; total: number }>()
  for (const { unidadMedida, cantidad } of descartesMockDelMes(periodo)) {
    const grupo = porUnidad.get(unidadMedida) ?? { cantidad: 0, total: 0 }
    porUnidad.set(unidadMedida, { cantidad: grupo.cantidad + cantidad, total: grupo.total + 1 })
  }
  return [...porUnidad].toSorted(([a], [b]) => a.localeCompare(b))
}

function sumar(asistencia: readonly Asistencia[], campo: 'turnosEmitidos' | 'turnosAtendidos') {
  return asistencia.reduce((total, dia) => total + dia[campo], 0)
}

export function crearHandlersReporteGestion(identificar: Identificar) {
  return [
    http.get('*/reportes/gestion', async ({ request }) => {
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

      const hoy = fechaDeHoy()
      const asistenciaDiaria = diasDelMes(periodo).flatMap((fecha) => {
        const asistencia = asistenciaDe(fecha, hoy)
        return asistencia ? [asistencia] : []
      })
      const descartes = descartesPorUnidad(periodo)

      return HttpResponse.json({
        periodo,
        turnosEmitidos: sumar(asistenciaDiaria, 'turnosEmitidos'),
        turnosAtendidos: sumar(asistenciaDiaria, 'turnosAtendidos'),
        diasAtencion: asistenciaDiaria.filter((dia) => dia.turnosAtendidos > 0).length,
        descartesRegistrados: descartes.reduce((total, [, grupo]) => total + grupo.total, 0),
        actasAutorizadas: 0,
        asistenciaDiaria,
        descartesPorUnidad: descartes.map(([unidadMedida, { cantidad }]) => ({
          unidadMedida,
          cantidad,
        })),
        fotos: [],
      })
    }),
  ]
}
