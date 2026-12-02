import { useId } from 'react'
import { NavLink } from 'react-router'
import { tienePermiso } from '@/modules/auth/domain/permisos.ts'
import { useAuth } from '@/modules/auth/ui/contextoAuth.ts'
import { MODULOS } from '../modulos.ts'
import type { OpcionDeMenu } from '../opcionesDeMenu.ts'

const CLASES_ENLACE =
  'flex min-h-touch w-full flex-col items-center justify-center gap-0.5 rounded-md text-label font-medium transition duration-150 ease-press active:scale-99 lg:flex-row lg:justify-start lg:gap-3 lg:px-4 lg:text-body'

function clasesEnlace({ isActive }: { readonly isActive: boolean }) {
  const estado = isActive
    ? 'bg-primary-soft text-primary'
    : 'text-ink-secondary hover:bg-surface-hover'
  return `${CLASES_ENLACE} ${estado}`
}

interface NavegacionPrincipalProps {
  readonly opciones: readonly OpcionDeMenu[]
}

export function NavegacionPrincipal({ opciones }: NavegacionPrincipalProps) {
  const { usuario } = useAuth()
  const idMas = useId()
  const modulosPermitidos = MODULOS.filter(({ permiso }) => tienePermiso(usuario, permiso))

  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-0 bottom-0 z-10 border-t border-hairline bg-surface px-1 pt-2 pb-safe lg:top-0 lg:right-auto lg:w-64 lg:overflow-y-auto lg:border-t-0 lg:border-r lg:px-4 lg:pt-12 lg:pb-56 print:hidden"
    >
      <p className="hidden px-4 pb-6 text-title font-semibold text-ink lg:block">Pan para Todos</p>
      <ul className="flex gap-2 lg:flex-col">
        {modulosPermitidos.map(({ ruta, nombre, Icono }) => (
          <li key={ruta} className="min-w-12 flex-auto lg:flex-none">
            <NavLink to={ruta} end={ruta === '/'} className={clasesEnlace}>
              <Icono aria-hidden="true" className="size-5" />
              {nombre}
            </NavLink>
          </li>
        ))}
      </ul>
      {opciones.length > 0 && (
        <div className="hidden lg:mt-4 lg:flex lg:flex-col lg:gap-2 lg:border-t lg:border-hairline lg:pt-4">
          <p id={idMas} className="px-4 text-label font-medium text-ink-muted">
            Más
          </p>
          <ul aria-labelledby={idMas} className="flex flex-col gap-2">
            {opciones.map(({ ruta, nombre, Icono }) => (
              <li key={ruta}>
                <NavLink to={ruta} className={clasesEnlace}>
                  <Icono aria-hidden="true" className="size-5" />
                  {nombre}
                </NavLink>
              </li>
            ))}
          </ul>
        </div>
      )}
    </nav>
  )
}
