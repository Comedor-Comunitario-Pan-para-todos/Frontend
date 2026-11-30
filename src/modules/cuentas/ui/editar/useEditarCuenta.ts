import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { esCorreoEnUso } from '@/modules/cuentas/domain/CorreoEnUso.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import {
  camposDe,
  esquemaEditarCuenta,
  type CamposEditarCuenta,
} from '../formulario/esquemaCuenta.ts'

export function useEditarCuenta(cuenta: Cuenta, alTerminar: () => void) {
  const { editarCuenta } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const formulario = useForm<CamposEditarCuenta>({
    resolver: zodResolver(esquemaEditarCuenta),
    mode: 'onTouched',
    defaultValues: camposDe(cuenta),
  })

  const edicion = useMutation({
    mutationFn: (campos: CamposEditarCuenta) => editarCuenta(cuenta, campos),
    onSuccess: async (editada) => {
      constancia.confirmar({
        titulo: 'Cambios guardados',
        detalle: `${editada.nombreCompleto} · ${NOMBRE_DE_ROL[editada.rol]}.`,
        resumen: editada.nombreCompleto,
      })
      alTerminar()
      await consultas.invalidateQueries({ queryKey: ['cuentas'] })
    },
    onError: (error) => {
      if (esCorreoEnUso(error)) {
        formulario.setError(
          'email',
          { message: 'Ya existe una cuenta con este correo.' },
          { shouldFocus: true },
        )
      }
    },
  })

  // React Hook Form solo calcula isDirty si se lee durante el render.
  const { isDirty } = formulario.formState

  return {
    formulario,
    enviar: formulario.handleSubmit((campos) => {
      if (isDirty) edicion.mutate(campos)
      else alTerminar()
    }),
    enviando: edicion.isPending,
    error: esCorreoEnUso(edicion.error) ? null : edicion.error,
  }
}
