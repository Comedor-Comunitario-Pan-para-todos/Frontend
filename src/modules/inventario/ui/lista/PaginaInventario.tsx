import { History, LoaderCircle, PackageOpen, PackagePlus, ThermometerSnowflake } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { usePermiso } from '@/modules/auth/index.ts'
import { FormularioDescarte } from '@/modules/descartes/ui/registro/FormularioDescarte.tsx'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { Buscador } from '@/shared/ui/Buscador.tsx'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { Paginacion } from '@/shared/ui/Paginacion.tsx'
import { FormularioRegistrarLote } from '../registro/FormularioRegistrarLote.tsx'
import { FilaLote } from './FilaLote.tsx'
import { FiltrosInventario } from './FiltrosInventario.tsx'
import { useInventario, type ListaDeLotes } from './useInventario.ts'

const FILAS_DE_ESPERA = [1, 2, 3, 4]

function bodegaVacia({ estado, buscando, pagina, textoBuscado, conFiltros }: ListaDeLotes) {
  return (
    estado === 'listo' && !buscando && pagina?.total === 0 && textoBuscado === '' && !conFiltros
  )
}

function describir(lista: ListaDeLotes): string {
  const { estado, buscando, pagina, textoBuscado, conFiltros } = lista
  if (estado === 'error' || bodegaVacia(lista)) return ''
  if (estado === 'cargando') return 'Cargando inventario…'
  if (buscando) return 'Buscando…'
  const total = pagina?.total ?? 0
  if (total === 0) {
    if (conFiltros) return 'No hay lotes con estos filtros.'
    return `No hay lotes de «${textoBuscado}».`
  }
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

interface TablaDeLotesProps {
  readonly lista: ListaDeLotes
  readonly alDescartar: ((lote: Lote) => void) | null
}

function TablaDeLotes({ lista, alDescartar }: TablaDeLotesProps) {
  const { pagina, buscando } = lista
  if (!pagina || pagina.lotes.length === 0) return null
  const hoy = fechaDeHoy()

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
          <span className="min-w-0 flex-1">Insumo</span>
          <span className="w-40 shrink-0">Cantidad</span>
          <span className="w-64 shrink-0">Fechas</span>
          <span className="w-52 shrink-0">Vencimiento</span>
          {alDescartar && <span className="w-touch shrink-0" />}
        </div>
        <ul className="flex flex-col gap-3 md:grid md:grid-cols-2 xl:flex xl:gap-0 xl:divide-y xl:divide-hairline">
          {pagina.lotes.map((lote) => (
            <FilaLote
              key={lote.id}
              lote={lote}
              hoy={hoy}
              alDescartar={alDescartar && (() => alDescartar(lote))}
            />
          ))}
        </ul>
      </div>

      <Paginacion
        etiqueta="Páginas del inventario"
        pagina={pagina.pagina}
        totalPaginas={pagina.totalPaginas}
        alCambiar={lista.irAPagina}
      />
    </>
  )
}

export function PaginaInventario() {
  const lista = useInventario()
  const descripcion = describir(lista)
  const sinResultados = lista.estado === 'listo' && !lista.buscando && lista.pagina?.total === 0
  const puedeRegistrar = usePermiso('inventario.registrar')
  const [registrando, setRegistrando] = useState(false)
  const cerrarRegistro = () => setRegistrando(false)
  const puedeDescartar = usePermiso('inventario.descartar')
  const [descartando, setDescartando] = useState<Lote | null>(null)
  const cerrarDescarte = () => setDescartando(null)
  const puedeReportarFrio = usePermiso('inventario.reportarFrio')

  return (
    <div className="mx-auto flex w-full max-w-wide flex-col gap-6">
      <header className="flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-heading font-semibold text-ink">Inventario</h1>
          <p className="text-body text-ink-secondary">
            Los insumos en bodega, primero los que vencen antes.
          </p>
        </div>
        <div className="flex flex-col gap-2 md:flex-row-reverse md:justify-end md:whitespace-nowrap">
          {puedeRegistrar && (
            <Boton onClick={() => setRegistrando(true)} className="w-full md:w-auto">
              <PackagePlus aria-hidden="true" className="size-5" />
              Registrar lote
            </Boton>
          )}
          <Link
            to="/inventario/descartes"
            className="inline-flex min-h-touch items-center justify-center gap-2 rounded-md border border-border-input bg-surface px-6 py-2 text-body-lg font-semibold text-ink transition duration-150 ease-press hover:bg-surface-hover active:translate-y-px active:scale-99"
          >
            <History aria-hidden="true" className="size-5" />
            Ver descartes
          </Link>
          {puedeReportarFrio && (
            <Link
              to="/inventario/frio"
              className="inline-flex min-h-touch items-center justify-center gap-2 rounded-md border border-border-input bg-surface px-6 py-2 text-body-lg font-semibold text-ink transition duration-150 ease-press hover:bg-surface-hover active:translate-y-px active:scale-99"
            >
              <ThermometerSnowflake aria-hidden="true" className="size-5" />
              Reportar falla de frío
            </Link>
          )}
        </div>
      </header>

      <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
        <div className="xl:flex-1">
          <Buscador
            etiqueta="Buscar insumo"
            placeholder="Nombre del insumo"
            valor={lista.texto}
            alCambiar={lista.cambiarTexto}
          />
        </div>
        <FiltrosInventario lista={lista} />
      </div>

      <section aria-label="Lotes en bodega" className="flex flex-col gap-4">
        <p
          role="status"
          className={
            descripcion === ''
              ? 'sr-only'
              : 'flex min-h-6 items-center gap-2 text-body text-ink-secondary'
          }
        >
          {lista.buscando && lista.estado !== 'error' && (
            <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" />
          )}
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

        {bodegaVacia(lista) && (
          <AvisoCentrado icono={PackageOpen} tono="neutro" titulo="Todavía no hay insumos">
            Cuando se registre el primer lote aparecerá aquí.
          </AvisoCentrado>
        )}

        {lista.estado === 'listo' && (
          <TablaDeLotes lista={lista} alDescartar={puedeDescartar ? setDescartando : null} />
        )}

        {sinResultados && lista.conFiltros && (
          <Boton variante="secundario" onClick={lista.quitarFiltros} className="md:self-start">
            Quitar filtros
          </Boton>
        )}
      </section>

      <HojaInferior abierta={registrando} titulo="Registrar lote" alCerrar={cerrarRegistro}>
        {registrando && <FormularioRegistrarLote alTerminar={cerrarRegistro} />}
      </HojaInferior>

      <HojaInferior
        abierta={descartando !== null}
        titulo="Descartar alimentos"
        alCerrar={cerrarDescarte}
      >
        {descartando && <FormularioDescarte lote={descartando} alTerminar={cerrarDescarte} />}
      </HojaInferior>
    </div>
  )
}
