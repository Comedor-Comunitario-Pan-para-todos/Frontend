import { Lock } from 'lucide-react'
import type { UseFormRegisterReturn } from 'react-hook-form'
import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import { ALCANCE_DE_ROL, ROLES_POR_ACCESO } from '@/modules/cuentas/domain/alcanceDeRol.ts'

interface OpcionesDeRolProps {
  readonly registro: UseFormRegisterReturn<'rol'>
  readonly rolFijo?: Rol
}

const CLASES_OPCION =
  'flex min-h-touch cursor-pointer items-center gap-3 rounded-md border border-border-input bg-surface px-4 py-3 transition duration-150 ease-press hover:bg-surface-hover has-checked:border-primary has-checked:bg-primary-soft'

export function OpcionesDeRol({ registro, rolFijo }: OpcionesDeRolProps) {
  if (rolFijo) {
    return (
      <div className="flex flex-col gap-1">
        <p className="text-label font-medium text-ink">Rol</p>
        <p className="flex min-h-touch items-center gap-3 rounded-md bg-surface-subtle px-4 text-body text-ink-secondary">
          <Lock aria-hidden="true" className="size-5 shrink-0" />
          {NOMBRE_DE_ROL[rolFijo]}
        </p>
        <p className="text-label text-ink-muted">No puede cambiar su propio rol.</p>
      </div>
    )
  }

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1 text-label font-medium text-ink">Rol</legend>
      {ROLES_POR_ACCESO.map((rol) => (
        <label key={rol} className={CLASES_OPCION}>
          <input
            {...registro}
            type="radio"
            value={rol}
            className="size-5 shrink-0 cursor-pointer accent-primary"
          />
          <span className="flex min-w-0 flex-col">
            <span className="text-body font-semibold text-ink">{NOMBRE_DE_ROL[rol]}</span>
            <span className="text-label text-ink-secondary">{ALCANCE_DE_ROL[rol]}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
