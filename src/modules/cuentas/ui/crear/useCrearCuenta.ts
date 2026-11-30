import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import { esCorreoEnUso } from '@/modules/cuentas/domain/CorreoEnUso.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import {
  CAMPOS_INICIALES,
  esquemaCrearCuenta,
  type CamposCrearCuenta,
} from '../formulario/esquemaCuenta.ts'

export function useCrearCuenta(alTerminar: () => void) {
  const { crearCuenta } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const formulario = useForm<CamposCrearCuenta>({
    resolver: zodResolver(esquemaCrearCuenta),
    mode: 'onTouched',
    defaultValues: CAMPOS_INICIALES,
  })

  const creacion = useMutation({
    mutationFn: crearCuenta,
    onSuccess: async (cuenta) => {
      constancia.confirmar({
        titulo: 'Cuenta creada',
        detalle: `${cuenta.nombreCompleto} · ${NOMBRE_DE_ROL[cuenta.rol]}. Ya puede iniciar sesión con su correo.`,
        resumen: cuenta.nombreCompleto,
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

  return {
    formulario,
    enviar: formulario.handleSubmit((campos) => creacion.mutate(campos)),
    enviando: creacion.isPending,
    error: esCorreoEnUso(creacion.error) ? null : creacion.error,
  }
}
