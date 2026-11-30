import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'

export function useReactivarCuenta() {
  const { cambiarEstadoCuenta } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()

  const reactivacion = useMutation({
    mutationFn: (cuenta: Cuenta) => cambiarEstadoCuenta(cuenta.id, true),
    onSuccess: async (reactivada) => {
      constancia.confirmar({
        titulo: 'Cuenta reactivada',
        detalle: `${reactivada.nombreCompleto} ya puede iniciar sesión otra vez.`,
        resumen: reactivada.nombreCompleto,
      })
      await consultas.invalidateQueries({ queryKey: ['cuentas'] })
    },
    onError: (error, cuenta) => {
      constancia.avisarFallo({
        titulo: 'No se reactivó la cuenta',
        detalle: `${cuenta.nombreCompleto}: ${mensajeDeError(error)}`,
        reintentar: () => reactivacion.mutate(cuenta),
      })
    },
  })

  return {
    reactivar: (cuenta: Cuenta) => reactivacion.mutate(cuenta),
    idReactivando: reactivacion.isPending ? reactivacion.variables.id : null,
  }
}
