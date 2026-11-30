import { Check } from 'lucide-react'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { CamposDeCuenta } from '../formulario/CamposDeCuenta.tsx'
import { useEditarCuenta } from './useEditarCuenta.ts'

interface FormularioEditarCuentaProps {
  readonly cuenta: Cuenta
  readonly esPropia: boolean
  readonly alTerminar: () => void
}

export function FormularioEditarCuenta({
  cuenta,
  esPropia,
  alTerminar,
}: FormularioEditarCuentaProps) {
  const { formulario, enviar, enviando, error } = useEditarCuenta(cuenta, alTerminar)
  const { register, formState } = formulario

  return (
    <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
      <p className="text-body text-ink-secondary">
        Cambie el nombre, el correo o el rol. La contraseña no se edita aquí.
      </p>
      <CamposDeCuenta
        register={register}
        errores={formState.errors}
        rolFijo={esPropia ? cuenta.rol : undefined}
      />
      {error && (
        <Alerta tipo="peligro" titulo="No se guardaron los cambios">
          {mensajeDeError(error)} Lo que escribió sigue aquí.
        </Alerta>
      )}
      <div className="flex flex-col gap-2 md:flex-row-reverse">
        <Boton type="submit" cargando={enviando} className="md:flex-1">
          {!enviando && <Check aria-hidden="true" className="size-5" />}
          Guardar cambios
        </Boton>
        <Boton variante="secundario" onClick={alTerminar}>
          Cancelar
        </Boton>
      </div>
    </form>
  )
}
