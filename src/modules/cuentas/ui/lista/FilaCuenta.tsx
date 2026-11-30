import { Ban, CircleCheck, Pencil, UserCheck, UserX } from 'lucide-react'
import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { formatearFechaYHora } from '@/shared/ui/formatearFechaYHora.ts'
import { MenuAcciones, type OpcionMenu } from '@/shared/ui/MenuAcciones.tsx'

interface FilaCuentaProps {
  readonly cuenta: Cuenta
  readonly esPropia: boolean
  readonly reactivando: boolean
  readonly alEditar: () => void
  readonly alDesactivar: () => void
  readonly alReactivar: () => void
}

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0).toUpperCase())
    .join('')
}

function EstadoCuenta({ activa }: { readonly activa: boolean }) {
  const Icono = activa ? CircleCheck : Ban
  return (
    <span
      className={`flex items-center gap-1 text-label font-medium ${activa ? 'text-success' : 'text-ink-muted'}`}
    >
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {activa ? 'Activa' : 'Inactiva'}
    </span>
  )
}

export function FilaCuenta({
  cuenta,
  esPropia,
  reactivando,
  alEditar,
  alDesactivar,
  alReactivar,
}: FilaCuentaProps) {
  const { nombreCompleto, email, rol, activa, actualizadaEn } = cuenta
  const editar: OpcionMenu = {
    etiqueta: esPropia ? 'Editar mis datos' : 'Editar',
    Icono: Pencil,
    alElegir: alEditar,
  }
  const cambiarEstado: OpcionMenu = activa
    ? { etiqueta: 'Desactivar', Icono: UserX, tono: 'peligro', alElegir: alDesactivar }
    : { etiqueta: 'Reactivar', Icono: UserCheck, tono: 'exito', alElegir: alReactivar }
  const opciones = esPropia ? [editar] : [editar, cambiarEstado]

  return (
    <li className="relative flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card xl:flex-row xl:items-center xl:gap-4 xl:rounded-none xl:border-0 xl:bg-transparent xl:px-6 xl:py-3 xl:shadow-none">
      <div className="flex min-w-0 items-center gap-3 pr-12 xl:flex-1 xl:pr-0">
        <span
          aria-hidden="true"
          className={`flex size-10 shrink-0 items-center justify-center rounded-md text-label font-medium ${activa ? 'bg-primary-soft text-primary' : 'bg-surface-subtle text-ink-secondary'}`}
        >
          {iniciales(nombreCompleto)}
        </span>
        <div className="min-w-0">
          <p className="text-body font-semibold text-ink">
            {nombreCompleto}
            {esPropia && <span className="font-normal text-ink-muted"> (usted)</span>}
          </p>
          <p className="truncate text-label text-ink-secondary">{email}</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 xl:w-72 xl:shrink-0">
        <span className="inline-flex rounded-pill bg-surface-subtle px-3 py-1 text-label font-medium text-ink-secondary">
          {NOMBRE_DE_ROL[rol]}
        </span>
        <EstadoCuenta activa={activa} />
        <span className="text-label text-ink-muted">
          Modificada el <span className="font-mono">{formatearFechaYHora(actualizadaEn)}</span>
        </span>
      </div>

      <div className="absolute top-2 right-2 xl:static xl:w-touch xl:shrink-0">
        <MenuAcciones
          etiqueta={`Acciones de ${nombreCompleto}`}
          cargando={reactivando}
          opciones={opciones}
        />
      </div>
    </li>
  )
}
