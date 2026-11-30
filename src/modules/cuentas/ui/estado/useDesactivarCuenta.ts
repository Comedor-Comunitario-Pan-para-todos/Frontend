import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'

export function useDesactivarCuenta(cuenta: Cuenta, alTerminar: () => void) {
  const { cambiarEstadoCuenta } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()

  const desactivacion = useMutation({
    mutationFn: () => cambiarEstadoCuenta(cuenta.id, false),
    onSuccess: async (desactivada) => {
      constancia.confirmar({
        titulo: 'Cuenta desactivada',
        detalle: `${desactivada.nombreCompleto} ya no puede iniciar sesión. Su historial se conserva.`,
        resumen: desactivada.nombreCompleto,
      })
      alTerminar()
      await consultas.invalidateQueries({ queryKey: ['cuentas'] })
    },
  })

  return {
    desactivar: () => desactivacion.mutate(),
    desactivando: desactivacion.isPending,
    error: desactivacion.error,
  }
}
