import { ChevronRight, LogOut, Menu, X } from 'lucide-react'
import { useEffect, useId, useRef, useState } from 'react'
import { matchPath, NavLink, useLocation } from 'react-router'
import { useAuth } from '@/modules/auth/index.ts'
import type { OpcionDeMenu } from '../opcionesDeMenu.ts'

interface MenuCabeceraProps {
  readonly opciones: readonly OpcionDeMenu[]
}

const CLASES_FILA =
  'flex min-h-touch w-full items-center gap-3 rounded-md px-2 py-2 text-left transition duration-150 ease-press hover:bg-surface-hover active:scale-99'

/** Botón ☰ del teléfono y su panel lateral. En portátil las opciones van en la barra lateral. */
export function MenuCabecera({ opciones }: MenuCabeceraProps) {
  const [abierto, setAbierto] = useState(false)
  const { pathname } = useLocation()
  const { cerrarSesion } = useAuth()
  const dialogo = useRef<HTMLDialogElement>(null)
  const idTitulo = useId()
  const enUnaOpcion = opciones.some(({ ruta }) => matchPath({ path: ruta, end: false }, pathname))
  const cerrar = () => setAbierto(false)

  useEffect(() => {
    const elemento = dialogo.current
    if (!elemento) return
    if (abierto && !elemento.open) elemento.showModal()
    if (!abierto && elemento.open) elemento.close()
  }, [abierto])

  const estadoBoton = enUnaOpcion
    ? 'border-primary bg-primary-soft text-primary'
    : 'border-border-input bg-surface text-ink hover:bg-surface-hover'

  return (
    <>
      <button
        type="button"
        aria-label="Abrir menú"
        aria-haspopup="dialog"
        aria-expanded={abierto}
        aria-current={enUnaOpcion || undefined}
        onClick={() => setAbierto(true)}
        className={`flex size-touch shrink-0 items-center justify-center rounded-md border transition duration-150 ease-press active:scale-99 lg:hidden ${estadoBoton}`}
      >
        <Menu aria-hidden="true" className="size-6" />
      </button>

      <dialog
        ref={dialogo}
        aria-labelledby={idTitulo}
        onCancel={(evento) => {
          evento.preventDefault()
          cerrar()
        }}
        className="m-0 h-dvh max-h-dvh w-80 max-w-full rounded-r-lg bg-surface text-ink shadow-raised backdrop:bg-surface-dark/50"
      >
        {abierto && (
          <div className="flex h-full flex-col gap-2 px-4 pt-2 pb-safe">
            <div className="flex items-center justify-between gap-3">
              <h2 id={idTitulo} className="text-title font-semibold text-ink">
                Más opciones
              </h2>
              <button
                type="button"
                aria-label="Cerrar menú"
                onClick={cerrar}
                className="-mr-2 flex size-touch shrink-0 items-center justify-center rounded-md text-ink-secondary transition duration-150 ease-press hover:bg-surface-hover"
              >
                <X aria-hidden="true" className="size-6" />
              </button>
            </div>

            <ul className="flex flex-col gap-2">
              {opciones.map(({ ruta, nombre, descripcion, Icono }) => (
                <li key={ruta}>
                  <NavLink
                    to={ruta}
                    onClick={cerrar}
                    className={({ isActive }) =>
                      `${CLASES_FILA} ${isActive ? 'bg-primary-soft' : ''}`
                    }
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary-soft text-primary">
                      <Icono aria-hidden="true" className="size-5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="text-body font-semibold text-ink">{nombre}</span>
                      <span className="text-label text-ink-secondary">{descripcion}</span>
                    </span>
                    <ChevronRight aria-hidden="true" className="size-5 shrink-0 text-ink-muted" />
                  </NavLink>
                </li>
              ))}
            </ul>

            <div className="mt-auto border-t border-hairline pt-4 pb-4">
              <button type="button" onClick={cerrarSesion} className={CLASES_FILA}>
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-surface-subtle text-ink-secondary">
                  <LogOut aria-hidden="true" className="size-5" />
                </span>
                <span className="text-body font-semibold text-ink">Cerrar sesión</span>
              </button>
            </div>
          </div>
        )}
      </dialog>
    </>
  )
}
