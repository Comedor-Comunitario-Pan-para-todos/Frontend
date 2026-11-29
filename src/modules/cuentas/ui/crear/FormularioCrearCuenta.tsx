import { UserPlus } from 'lucide-react'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoContrasena } from '@/shared/ui/CampoContrasena.tsx'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { OpcionesDeRol } from './OpcionesDeRol.tsx'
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
      <CampoTexto
        etiqueta="Nombre completo"
        placeholder="Ej.: Carlos Andrés Pérez"
        autoComplete="off"
        error={errors.nombreCompleto?.message}
        {...register('nombreCompleto')}
      />
      <CampoTexto
        etiqueta="Correo electrónico"
        placeholder="Ej.: nombre@correo.com"
        type="email"
        inputMode="email"
        autoComplete="off"
        autoCapitalize="none"
        spellCheck={false}
        error={errors.email?.message}
        {...register('email')}
      />
      <CampoContrasena
        etiqueta="Contraseña temporal"
        autoComplete="new-password"
        ayuda="Mínimo 8 caracteres. Entréguesela a la persona en privado."
        error={errors.contrasenaTemporal?.message}
        {...register('contrasenaTemporal')}
      />
      <OpcionesDeRol registro={register('rol')} />
      <Alerta tipo="privacidad">
        Asigne solo el rol que la persona necesita: cada rol ve datos distintos (Ley 1581).
      </Alerta>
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
        <Boton variante="secundario" onClick={alTerminar} className="md:flex-1">
          Cancelar
        </Boton>
      </div>
    </form>
  )
}
