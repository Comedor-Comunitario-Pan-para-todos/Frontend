import { Ban, CircleCheck, Pencil } from 'lucide-react'
import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { Boton } from '@/shared/ui/Boton.tsx'
import { formatearFechaYHora } from '@/shared/ui/formatearFechaYHora.ts'

interface FilaCuentaProps {
  readonly cuenta: Cuenta
  readonly esPropia: boolean
  readonly alEditar: () => void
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

export function FilaCuenta({ cuenta, esPropia, alEditar }: FilaCuentaProps) {
  const { nombreCompleto, email, rol, activa, actualizadaEn } = cuenta

  return (
    <li className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card lg:flex-row lg:items-center lg:gap-4 lg:rounded-none lg:border-0 lg:px-6 lg:py-3 lg:shadow-none">
      <div className="flex min-w-0 items-center gap-3 lg:w-80 lg:shrink-0">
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

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 lg:contents">
        <span className="lg:w-40 lg:shrink-0">
          <span className="inline-flex rounded-pill bg-surface-subtle px-3 py-1 text-label font-medium text-ink-secondary">
            {NOMBRE_DE_ROL[rol]}
          </span>
        </span>
        <span className="lg:w-28 lg:shrink-0">
          <EstadoCuenta activa={activa} />
        </span>
        <span className="text-label text-ink-muted lg:w-48 lg:shrink-0 lg:text-ink-secondary">
          <span className="lg:sr-only">Modificada el </span>
          <span className="font-mono">{formatearFechaYHora(actualizadaEn)}</span>
        </span>
      </div>

      <Boton
        variante="secundario"
        onClick={alEditar}
        aria-label={esPropia ? undefined : `Editar a ${nombreCompleto}`}
        className="lg:ml-auto"
      >
        <Pencil aria-hidden="true" className="size-5" />
        {esPropia ? 'Editar mis datos' : 'Editar'}
      </Boton>
    </li>
  )
}
