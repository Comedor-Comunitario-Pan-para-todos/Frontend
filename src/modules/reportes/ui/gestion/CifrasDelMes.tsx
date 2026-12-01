import { CalendarCheck, FileCheck, Trash2, UtensilsCrossed } from 'lucide-react'
import { porcentajeDeAtencion } from '@/modules/reportes/domain/porcentajeDeAtencion.ts'
import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'
import { CifraDeGestion } from './CifraDeGestion.tsx'

const NUMERO = new Intl.NumberFormat('es-CO')

function detalleDeRaciones(reporte: ReporteGestion): string {
  const porcentaje = porcentajeDeAtencion(reporte)
  if (porcentaje === null) return 'No se entregaron turnos'
  const turnos = reporte.turnosEmitidos === 1 ? 'turno entregado' : 'turnos entregados'
  return `De ${NUMERO.format(reporte.turnosEmitidos)} ${turnos} (${porcentaje} %)`
}

export function CifrasDelMes({ reporte }: { readonly reporte: ReporteGestion }) {
  return (
    <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
      <CifraDeGestion
        icono={UtensilsCrossed}
        tono="exito"
        titulo="Raciones entregadas"
        valor={reporte.turnosAtendidos}
        detalle={detalleDeRaciones(reporte)}
      />
      <CifraDeGestion
        icono={CalendarCheck}
        tono="neutro"
        titulo="Días de atención"
        valor={reporte.diasAtencion}
        detalle="Con al menos una ración entregada"
      />
      <CifraDeGestion
        icono={Trash2}
        tono="aviso"
        titulo="Descartes registrados"
        valor={reporte.descartesRegistrados}
        detalle="Alimentos dados de baja"
      />
      <CifraDeGestion
        icono={FileCheck}
        tono="neutro"
        titulo="Actas autorizadas"
        valor={reporte.actasAutorizadas}
        detalle="Actas de descarte firmadas"
      />
    </ul>
  )
}
