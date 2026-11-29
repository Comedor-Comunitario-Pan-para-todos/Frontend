import type { UseFormRegisterReturn } from 'react-hook-form'
import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import { ALCANCE_DE_ROL, ROLES_POR_ACCESO } from '@/modules/cuentas/domain/alcanceDeRol.ts'

interface OpcionesDeRolProps {
  readonly registro: UseFormRegisterReturn<'rol'>
}

const CLASES_OPCION =
  'flex min-h-touch cursor-pointer items-center gap-3 rounded-md border border-border-input bg-surface px-4 py-3 transition duration-150 ease-press hover:bg-surface-hover has-checked:border-primary has-checked:bg-primary-soft'

export function OpcionesDeRol({ registro }: OpcionesDeRolProps) {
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
