import { LoaderCircle, UserPlus } from 'lucide-react'
import { useState } from 'react'
import { useAuth } from '@/modules/auth/index.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { FormularioCrearCuenta } from '../crear/FormularioCrearCuenta.tsx'
import { FormularioEditarCuenta } from '../editar/FormularioEditarCuenta.tsx'
import { BuscadorCuentas } from './BuscadorCuentas.tsx'
import { FilaCuenta } from './FilaCuenta.tsx'
import { FiltrosCuentas } from './FiltrosCuentas.tsx'
import { Paginacion } from './Paginacion.tsx'
import { useCuentas, type ListaDeCuentas } from './useCuentas.ts'

const FILAS_DE_ESPERA = [1, 2, 3, 4]

type Hoja = { readonly tipo: 'crear' } | { readonly tipo: 'editar'; readonly cuenta: Cuenta }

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
  readonly alEditar: (cuenta: Cuenta) => void
}

function TablaDeCuentas({ lista, alEditar }: TablaDeCuentasProps) {
  const { usuario } = useAuth()
  const { pagina, buscando } = lista
  if (!pagina || pagina.cuentas.length === 0) return null

  return (
    <>
      <div
        aria-busy={buscando || undefined}
        className={`transition-opacity duration-150 lg:overflow-hidden lg:rounded-lg lg:border lg:border-hairline lg:bg-surface lg:shadow-card ${buscando ? 'opacity-60' : ''}`}
      >
        <div
          aria-hidden="true"
          className="hidden gap-4 bg-surface-subtle px-6 py-3 text-label font-medium text-ink-secondary lg:flex"
        >
          <span className="w-80 shrink-0">Persona</span>
          <span className="w-40 shrink-0">Rol</span>
          <span className="w-28 shrink-0">Estado</span>
          <span className="w-48 shrink-0">Última modificación</span>
          <span className="ml-auto">Acciones</span>
        </div>
        <ul className="flex flex-col gap-3 lg:gap-0 lg:divide-y lg:divide-hairline">
          {pagina.cuentas.map((cuenta) => (
            <FilaCuenta
              key={cuenta.id}
              cuenta={cuenta}
              esPropia={cuenta.id === usuario?.id}
              alEditar={() => alEditar(cuenta)}
            />
          ))}
        </ul>
      </div>

      <Paginacion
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
          <BuscadorCuentas valor={lista.texto} alCambiar={lista.cambiarTexto} />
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

        {lista.estado === 'listo' && (
          <TablaDeCuentas
            lista={lista}
            alEditar={(cuenta) => setHoja({ tipo: 'editar', cuenta })}
          />
        )}

        {sinResultados && lista.conFiltros && (
          <Boton variante="secundario" onClick={lista.quitarFiltros} className="md:self-start">
            Quitar filtros
          </Boton>
        )}
      </section>

      <HojaInferior
        abierta={hoja !== null}
        titulo={hoja?.tipo === 'editar' ? 'Editar cuenta' : 'Crear cuenta'}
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
      </HojaInferior>
    </div>
  )
}
