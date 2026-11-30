import type { ReactNode } from 'react'
import type { FieldErrors, UseFormRegister } from 'react-hook-form'
import type { Rol } from '@/modules/auth/domain/Usuario.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'
import type { CamposEditarCuenta } from './esquemaCuenta.ts'
import { OpcionesDeRol } from './OpcionesDeRol.tsx'

interface CamposDeCuentaProps {
  readonly register: UseFormRegister<CamposEditarCuenta>
  readonly errores: FieldErrors<CamposEditarCuenta>
  readonly rolFijo?: Rol
  readonly children?: ReactNode
}

export function CamposDeCuenta({ register, errores, rolFijo, children }: CamposDeCuentaProps) {
  return (
    <>
      <CampoTexto
        etiqueta="Nombre completo"
        placeholder="Ej.: Carlos Andrés Pérez"
        autoComplete="off"
        error={errores.nombreCompleto?.message}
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
        error={errores.email?.message}
        {...register('email')}
      />
      {children}
      <OpcionesDeRol registro={register('rol')} rolFijo={rolFijo} />
      {!rolFijo && (
        <Alerta tipo="privacidad">
          Asigne solo el rol que la persona necesita: cada rol ve datos distintos (Ley 1581).
        </Alerta>
      )}
    </>
  )
}
