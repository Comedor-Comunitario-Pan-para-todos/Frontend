import { ArrowLeft, LoaderCircle, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { FiltrosDescartes } from './FiltrosDescartes.tsx'
import { TablaDescartes } from './TablaDescartes.tsx'
import { useHistorialDescartes, type HistorialDescartes } from './useHistorialDescartes.ts'

function sinDescartes({ estado, pagina, conFiltros }: HistorialDescartes) {
  return estado === 'listo' && pagina?.total === 0 && !conFiltros
}

function describir(historial: HistorialDescartes): string {
  const { estado, buscando, pagina } = historial
  if (estado === 'error' || sinDescartes(historial)) return ''
  if (estado === 'cargando') return 'Cargando descartes…'
  if (buscando) return 'Buscando…'
  const total = pagina?.total ?? 0
  if (total === 0) return 'No hay descartes con estos filtros.'
  return total === 1 ? '1 descarte' : `${total} descartes`
}

export function PaginaDescartes() {
  const historial = useHistorialDescartes()
  const descripcion = describir(historial)
  const sinResultados =
    historial.estado === 'listo' && !historial.buscando && historial.pagina?.total === 0

  return (
    <div className="mx-auto flex w-full max-w-wide flex-col gap-6">
      <Link
        to="/inventario"
        className="-ml-2 inline-flex min-h-touch items-center gap-2 self-start rounded-md px-2 text-body font-medium text-ink transition duration-150 ease-press hover:bg-surface-hover"
      >
        <ArrowLeft aria-hidden="true" className="size-5 text-primary" />
        Volver al inventario
      </Link>

      <header className="flex flex-col gap-2">
        <h1 className="text-heading font-semibold text-ink">Descartes</h1>
        <p className="text-body text-ink-secondary">
          Los alimentos dados de baja, primero los más recientes.
        </p>
      </header>

      <FiltrosDescartes historial={historial} />

      <section aria-label="Descartes registrados" className="flex flex-col gap-4">
        <p
          role="status"
          className={
            descripcion === ''
              ? 'sr-only'
              : 'flex min-h-6 items-center gap-2 text-body text-ink-secondary'
          }
        >
          {historial.buscando && historial.estado !== 'error' && (
            <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" />
          )}
          {descripcion}
        </p>

        {historial.estado === 'error' && (
          <>
            <Alerta tipo="peligro" titulo="No se pudieron cargar los descartes">
              {mensajeDeError(historial.error)}
            </Alerta>
            <Boton onClick={historial.reintentar} className="md:self-start">
              Reintentar
            </Boton>
          </>
        )}

        {sinDescartes(historial) && (
          <AvisoCentrado icono={Trash2} tono="neutro" titulo="Todavía no hay descartes">
            Cuando se descarten alimentos de un lote aparecerán aquí.
          </AvisoCentrado>
        )}

        {historial.estado === 'listo' && <TablaDescartes historial={historial} />}

        {sinResultados && historial.conFiltros && (
          <Boton variante="secundario" onClick={historial.quitarFiltros} className="md:self-start">
            Quitar filtros
          </Boton>
        )}
      </section>
    </div>
  )
}
