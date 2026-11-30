import { UserX } from 'lucide-react'
import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { useDesactivarCuenta } from './useDesactivarCuenta.ts'

interface ConfirmarDesactivacionProps {
  readonly cuenta: Cuenta
  readonly alTerminar: () => void
}

export function ConfirmarDesactivacion({ cuenta, alTerminar }: ConfirmarDesactivacionProps) {
  const { desactivar, desactivando, error } = useDesactivarCuenta(cuenta, alTerminar)

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-danger-soft text-danger">
          <UserX aria-hidden="true" className="size-5" />
        </span>
        <div className="min-w-0">
          <p className="text-body font-semibold text-ink">{cuenta.nombreCompleto}</p>
          <p className="truncate text-label text-ink-secondary">{cuenta.email}</p>
          <p className="text-label text-ink-secondary">{NOMBRE_DE_ROL[cuenta.rol]}</p>
        </div>
      </div>
      <p className="text-body text-ink-secondary">
        Ya no podrá iniciar sesión. Sus registros e historial se conservan, y puede reactivar la
        cuenta cuando lo necesite.
      </p>
      {error && (
        <Alerta tipo="peligro" titulo="No se desactivó la cuenta">
          {mensajeDeError(error)}
        </Alerta>
      )}
      <div className="flex flex-col gap-2 md:flex-row-reverse">
        <Boton
          variante="peligro"
          onClick={desactivar}
          cargando={desactivando}
          className="md:flex-1"
        >
          {!desactivando && <UserX aria-hidden="true" className="size-5" />}
          Desactivar cuenta
        </Boton>
        <Boton variante="secundario" onClick={alTerminar}>
          Cancelar
        </Boton>
      </div>
    </div>
  )
}
