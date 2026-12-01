import { ArrowLeft, ChartColumn, LoaderCircle } from 'lucide-react'
import { Link } from 'react-router'
import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { CifrasDelMes } from './CifrasDelMes.tsx'
import { DescartesDelMes } from './DescartesDelMes.tsx'
import { ImprimirInforme } from './ImprimirInforme.tsx'
import { GraficoAsistencia } from './GraficoAsistencia.tsx'
import { nombreDelPeriodo } from './nombreDelPeriodo.ts'
import { SelectorPeriodo } from './SelectorPeriodo.tsx'
import { useReporteGestion } from './useReporteGestion.ts'

function sinActividad(reporte: ReporteGestion): boolean {
  return (
    reporte.turnosEmitidos === 0 &&
    reporte.descartesRegistrados === 0 &&
    reporte.actasAutorizadas === 0
  )
}

export function PaginaGestion() {
  const consulta = useReporteGestion()
  const { reporte, estado, buscando } = consulta
  const mes = nombreDelPeriodo(consulta.periodo)

  return (
    <div className="mx-auto flex w-full max-w-wide flex-col gap-6">
      <Link
        to="/reportes"
        className="-ml-2 inline-flex min-h-touch items-center gap-2 self-start rounded-md px-2 text-body font-medium text-ink transition duration-150 ease-press hover:bg-surface-hover print:hidden"
      >
        <ArrowLeft aria-hidden="true" className="size-5 text-primary" />
        Volver a reportes
      </Link>

      <header className="flex flex-col gap-2">
        <h1 className="text-heading font-semibold text-ink">Informe de gestión</h1>
        <p className="text-body text-ink-secondary">
          Las cifras del comedor para la Junta de Acción Comunal, mes a mes.
        </p>
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between print:hidden">
        <div className="md:w-full md:max-w-narrow">
          <SelectorPeriodo periodo={consulta.periodo} alCambiar={consulta.cambiarPeriodo} />
        </div>
        {estado === 'listo' && <ImprimirInforme mes={mes} />}
      </div>

      <Alerta tipo="privacidad" titulo="Solo cifras del comedor (Ley 1581)">
        Este informe no muestra nombres, documentos ni fotos de las personas atendidas.
      </Alerta>

      <section aria-label={`Informe de ${mes}`} className="flex flex-col gap-4">
        <p role="status" className="flex min-h-6 items-center gap-2 text-body text-ink-secondary">
          {(estado === 'cargando' || buscando) && (
            <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" />
          )}
          {estado === 'cargando' && 'Cargando informe…'}
          {estado === 'listo' && (buscando ? 'Buscando…' : `Informe de ${mes}`)}
        </p>

        {estado === 'error' && (
          <>
            <Alerta tipo="peligro" titulo="No se pudo cargar el informe">
              {mensajeDeError(consulta.error)}
            </Alerta>
            <Boton onClick={consulta.reintentar} className="md:self-start">
              Reintentar
            </Boton>
          </>
        )}

        {estado === 'listo' && reporte && (
          <div
            aria-busy={buscando || undefined}
            className={`flex flex-col gap-4 transition-opacity duration-150 ${buscando ? 'opacity-60' : ''}`}
          >
            {sinActividad(reporte) ? (
              <AvisoCentrado icono={ChartColumn} tono="neutro" titulo={`Sin actividad en ${mes}`}>
                Ese mes no se entregaron turnos ni se descartaron alimentos.
              </AvisoCentrado>
            ) : (
              <>
                <CifrasDelMes reporte={reporte} />
                <GraficoAsistencia dias={reporte.asistenciaDiaria} />
                <DescartesDelMes descartes={reporte.descartesPorUnidad} />
              </>
            )}
          </div>
        )}
      </section>

      <p className="hidden text-label text-ink-secondary print:block">
        Documento de uso confidencial de la Junta de Acción Comunal. No contiene datos personales
        (Ley 1581).
      </p>
    </div>
  )
}
