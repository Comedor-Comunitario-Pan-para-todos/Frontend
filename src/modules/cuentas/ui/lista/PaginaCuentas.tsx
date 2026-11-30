import { LoaderCircle, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/modules/auth/index.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { Buscador } from '@/shared/ui/Buscador.tsx'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { Paginacion } from '@/shared/ui/Paginacion.tsx'
import { FormularioCrearCuenta } from '../crear/FormularioCrearCuenta.tsx'
import { FormularioEditarCuenta } from '../editar/FormularioEditarCuenta.tsx'
import { ConfirmarDesactivacion } from '../estado/ConfirmarDesactivacion.tsx'
import { useReactivarCuenta } from '../estado/useReactivarCuenta.ts'
import { FilaCuenta } from './FilaCuenta.tsx'
import { FiltrosCuentas } from './FiltrosCuentas.tsx'
import { useCuentas, type ListaDeCuentas } from './useCuentas.ts'

const FILAS_DE_ESPERA = [1, 2, 3, 4]

type Hoja =
  { readonly tipo: 'crear' } | { readonly tipo: 'editar' | 'desactivar'; readonly cuenta: Cuenta }

const TITULO_DE_HOJA: Record<Hoja['tipo'], string> = {
  crear: 'Crear cuenta',
  editar: 'Editar cuenta',
  desactivar: 'Desactivar cuenta',
}

function describir({ estado, buscando, pagina, textoBuscado, conFiltros }: ListaDeCuentas): string {
  if (estado === 'error') return ''
  if (estado === 'cargando') return 'Cargando cuentas…'
  if (buscando) return 'Buscando…'
  const total = pagina?.total ?? 0
  if (total === 0) {
    if (conFiltros) return 'No hay cuentas con estos filtros.'
    return textoBuscado === '' ? 'Todavía no hay cuentas.' : `No hay cuentas con «${textoBuscado}».`
  }
  return total === 1 ? '1 cuenta' : `${total} cuentas`
}

function EsperaDeCuentas() {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-3">
      {FILAS_DE_ESPERA.map((fila) => (
        <li
          key={fila}
          className="flex animate-pulse items-center gap-3 rounded-lg border border-hairline bg-surface p-4"
        >
          <span className="size-10 shrink-0 rounded-md bg-surface-subtle" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-5 w-2/3 rounded-sm bg-surface-subtle" />
            <span className="h-4 w-1/2 rounded-sm bg-surface-subtle" />
          </span>
        </li>
      ))}
    </ul>
  )
}

interface TablaDeCuentasProps {
  readonly lista: ListaDeCuentas
  readonly alAbrir: (hoja: Hoja) => void
}

function TablaDeCuentas({ lista, alAbrir }: TablaDeCuentasProps) {
  const { usuario } = useAuth()
  const { reactivar, idReactivando } = useReactivarCuenta()
  const { pagina, buscando } = lista
  if (!pagina || pagina.cuentas.length === 0) return null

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
          <span className="min-w-0 flex-1">Persona</span>
          <span className="w-72 shrink-0">Rol y estado</span>
          <span className="w-touch shrink-0" />
        </div>
        <ul className="flex flex-col gap-3 md:grid md:grid-cols-2 xl:flex xl:gap-0 xl:divide-y xl:divide-hairline">
          {pagina.cuentas.map((cuenta) => (
            <FilaCuenta
              key={cuenta.id}
              cuenta={cuenta}
              esPropia={cuenta.id === usuario?.id}
              reactivando={idReactivando === cuenta.id}
              alEditar={() => alAbrir({ tipo: 'editar', cuenta })}
              alDesactivar={() => alAbrir({ tipo: 'desactivar', cuenta })}
              alReactivar={() => reactivar(cuenta)}
            />
          ))}
        </ul>
      </div>

      <Paginacion
        etiqueta="Páginas de cuentas"
        pagina={pagina.pagina}
        totalPaginas={pagina.totalPaginas}
        alCambiar={lista.irAPagina}
      />
    </>
  )
}

export function PaginaCuentas() {
  const lista = useCuentas()
  const descripcion = describir(lista)
  const sinResultados = lista.estado === 'listo' && !lista.buscando && lista.pagina?.total === 0
  const { usuario } = useAuth()
  const [hoja, setHoja] = useState<Hoja | null>(null)
  const cerrarHoja = () => setHoja(null)

  return (
    <div className="mx-auto flex w-full max-w-wide flex-col gap-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-heading font-semibold text-ink">Gestión de usuarios</h1>
          <p className="text-body text-ink-secondary">
            Quién puede entrar al sistema y con qué rol.
          </p>
        </div>
        <Boton onClick={() => setHoja({ tipo: 'crear' })} className="w-full md:w-auto">
          <UserPlus aria-hidden="true" className="size-5" />
          Crear cuenta
        </Boton>
      </header>

      <div className="flex flex-col gap-3 md:flex-row md:items-end">
        <div className="md:flex-1">
          <Buscador
            etiqueta="Buscar cuenta"
            placeholder="Nombre o correo"
            valor={lista.texto}
            alCambiar={lista.cambiarTexto}
          />
        </div>
        <FiltrosCuentas lista={lista} />
      </div>

      <section aria-label="Cuentas de usuario" className="flex flex-col gap-4">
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

        {lista.estado === 'cargando' && <EsperaDeCuentas />}

        {lista.estado === 'error' && (
          <>
            <Alerta tipo="peligro" titulo="No se pudieron cargar las cuentas">
              {mensajeDeError(lista.error)}
            </Alerta>
            <Boton onClick={lista.reintentar} className="md:self-start">
              Reintentar
            </Boton>
          </>
        )}

        {lista.estado === 'listo' && <TablaDeCuentas lista={lista} alAbrir={setHoja} />}

        {sinResultados && lista.conFiltros && (
          <Boton variante="secundario" onClick={lista.quitarFiltros} className="md:self-start">
            Quitar filtros
          </Boton>
        )}
      </section>

      <HojaInferior
        abierta={hoja !== null}
        titulo={hoja ? TITULO_DE_HOJA[hoja.tipo] : ''}
        alCerrar={cerrarHoja}
      >
        {hoja?.tipo === 'crear' && <FormularioCrearCuenta alTerminar={cerrarHoja} />}
        {hoja?.tipo === 'editar' && (
          <FormularioEditarCuenta
            cuenta={hoja.cuenta}
            esPropia={hoja.cuenta.id === usuario?.id}
            alTerminar={cerrarHoja}
          />
        )}
        {hoja?.tipo === 'desactivar' && (
          <ConfirmarDesactivacion cuenta={hoja.cuenta} alTerminar={cerrarHoja} />
        )}
      </HojaInferior>
    </div>
  )
}
