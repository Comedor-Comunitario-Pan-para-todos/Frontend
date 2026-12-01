import { Paginacion } from '@/shared/ui/Paginacion.tsx'
import { FilaDescarte } from './FilaDescarte.tsx'
import type { HistorialDescartes } from './useHistorialDescartes.ts'

export function TablaDescartes({ historial }: { readonly historial: HistorialDescartes }) {
  const { pagina, buscando } = historial
  if (!pagina || pagina.descartes.length === 0) return null

  return (
    <>
      <div
        aria-busy={buscando || undefined}
        className={`transition-opacity duration-150 xl:rounded-lg xl:border xl:border-hairline xl:bg-surface xl:shadow-card ${buscando ? 'opacity-60' : ''}`}
      >
        <div
          aria-hidden="true"
          className="hidden gap-4 rounded-t-lg bg-surface-subtle px-6 py-3 text-label font-medium text-ink-secondary xl:flex"
        >
          <span className="min-w-0 flex-1">Lote</span>
          <span className="w-32 shrink-0">Cantidad</span>
          <span className="w-56 shrink-0">Motivo</span>
          <span className="w-56 shrink-0">Responsables</span>
          <span className="w-52 shrink-0">Fecha</span>
        </div>
        <ul className="flex flex-col gap-3 md:grid md:grid-cols-2 xl:flex xl:gap-0 xl:divide-y xl:divide-hairline">
          {pagina.descartes.map((descarte) => (
            <FilaDescarte key={descarte.id} descarte={descarte} />
          ))}
        </ul>
      </div>

      <Paginacion
        etiqueta="Páginas de descartes"
        pagina={pagina.pagina}
        totalPaginas={pagina.totalPaginas}
        alCambiar={historial.irAPagina}
      />
    </>
  )
}
