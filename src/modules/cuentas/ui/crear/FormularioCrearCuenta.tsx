import { UserPlus } from 'lucide-react'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoContrasena } from '@/shared/ui/CampoContrasena.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { CamposDeCuenta } from '../formulario/CamposDeCuenta.tsx'
import { useCrearCuenta } from './useCrearCuenta.ts'

interface FormularioCrearCuentaProps {
  readonly alTerminar: () => void
}

export function FormularioCrearCuenta({ alTerminar }: FormularioCrearCuentaProps) {
  const { formulario, enviar, enviando, error } = useCrearCuenta(alTerminar)
  const { register, formState } = formulario
  const { errors } = formState

  return (
    <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
      <CamposDeCuenta register={register} errores={errors}>
        <CampoContrasena
          etiqueta="Contraseña temporal"
          autoComplete="new-password"
          ayuda="Mínimo 8 caracteres. Entréguesela a la persona en privado."
          error={errors.contrasenaTemporal?.message}
          {...register('contrasenaTemporal')}
        />
      </CamposDeCuenta>
      {error && (
        <Alerta tipo="peligro" titulo="No se creó la cuenta">
          {mensajeDeError(error)} Lo que escribió sigue aquí.
        </Alerta>
      )}
      <div className="flex flex-col gap-2 md:flex-row-reverse">
        <Boton type="submit" cargando={enviando} className="md:flex-1">
          {!enviando && <UserPlus aria-hidden="true" className="size-5" />}
          Crear cuenta
        </Boton>
        <Boton variante="secundario" onClick={alTerminar}>
          Cancelar
        </Boton>
      </div>
    </form>
  )
}
