import { PackageOpen } from 'lucide-react'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { FilaLote } from './FilaLote.tsx'
import { useInventario, type ListaDeLotes } from './useInventario.ts'

const FILAS_DE_ESPERA = [1, 2, 3, 4]

function describir({ estado, pagina }: ListaDeLotes): string {
  if (estado === 'error') return ''
  if (estado === 'cargando') return 'Cargando inventario…'
  const total = pagina?.total ?? 0
  if (total === 0) return ''
  return total === 1 ? '1 lote' : `${total} lotes`
}

function EsperaDelInventario() {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-3">
      {FILAS_DE_ESPERA.map((fila) => (
        <li
          key={fila}
          className="flex animate-pulse flex-col gap-2 rounded-lg border border-hairline bg-surface p-4"
        >
          <span className="h-5 w-2/3 rounded-sm bg-surface-subtle" />
          <span className="h-4 w-1/2 rounded-sm bg-surface-subtle" />
          <span className="h-7 w-32 rounded-pill bg-surface-subtle" />
        </li>
      ))}
    </ul>
  )
}

function TablaDeLotes({ lista }: { readonly lista: ListaDeLotes }) {
  const { pagina } = lista
  if (!pagina || pagina.lotes.length === 0) return null
  const hoy = fechaDeHoy()

  return (
    <div className="xl:rounded-lg xl:border xl:border-hairline xl:bg-surface xl:shadow-card">
      <div
        aria-hidden="true"
        className="hidden gap-4 rounded-t-lg bg-surface-subtle px-6 py-3 text-label font-medium text-ink-secondary xl:flex"
      >
        <span className="min-w-0 flex-1">Insumo</span>
        <span className="w-40 shrink-0">Cantidad</span>
        <span className="w-64 shrink-0">Fechas</span>
        <span className="w-52 shrink-0">Vencimiento</span>
      </div>
      <ul className="flex flex-col gap-3 md:grid md:grid-cols-2 xl:flex xl:gap-0 xl:divide-y xl:divide-hairline">
        {pagina.lotes.map((lote) => (
          <FilaLote key={lote.id} lote={lote} hoy={hoy} />
        ))}
      </ul>
    </div>
  )
}

export function PaginaInventario() {
  const lista = useInventario()
  const descripcion = describir(lista)
  const vacio = lista.estado === 'listo' && lista.pagina?.total === 0

  return (
    <div className="mx-auto flex w-full max-w-wide flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-heading font-semibold text-ink">Inventario</h1>
        <p className="text-body text-ink-secondary">
          Los insumos en bodega, primero los que vencen antes.
        </p>
      </header>

      <section aria-label="Lotes en bodega" className="flex flex-col gap-4">
        <p
          role="status"
          className={descripcion === '' ? 'sr-only' : 'text-body text-ink-secondary'}
        >
          {descripcion}
        </p>

        {lista.estado === 'cargando' && <EsperaDelInventario />}

        {lista.estado === 'error' && (
          <>
            <Alerta tipo="peligro" titulo="No se pudo cargar el inventario">
              {mensajeDeError(lista.error)}
            </Alerta>
            <Boton onClick={lista.reintentar} className="md:self-start">
              Reintentar
            </Boton>
          </>
        )}

        {vacio && (
          <AvisoCentrado icono={PackageOpen} tono="neutro" titulo="Todavía no hay insumos">
            Cuando se registre el primer lote aparecerá aquí.
          </AvisoCentrado>
        )}

        {lista.estado === 'listo' && <TablaDeLotes lista={lista} />}
      </section>
    </div>
  )
}
