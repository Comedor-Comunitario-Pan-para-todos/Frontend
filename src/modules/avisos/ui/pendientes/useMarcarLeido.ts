import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { AvisosPendientes, LoteConAviso } from '@/modules/avisos/domain/avisosPendientes.ts'
import { CLAVE_AVISOS } from './claves.ts'

function sinElLote(pendientes: AvisosPendientes, { idLote }: LoteConAviso): AvisosPendientes {
  return {
    vencidos: pendientes.vencidos.filter((lote) => lote.idLote !== idLote),
    porVencer: pendientes.porVencer.filter((lote) => lote.idLote !== idLote),
  }
}

/** Marca un lote como leído y lo saca de la lista sin esperar a la siguiente consulta. */
export function useMarcarLeido() {
  const { marcarLoteLeido } = useDependencias()
  const consultas = useQueryClient()

  const marcado = useMutation({
    mutationFn: (lote: LoteConAviso) => marcarLoteLeido(lote),
    onSuccess: (_nada, lote) => {
      consultas.setQueryData<AvisosPendientes>(
        CLAVE_AVISOS,
        (pendientes) => pendientes && sinElLote(pendientes, lote),
      )
      void consultas.invalidateQueries({ queryKey: CLAVE_AVISOS })
    },
  })

  return {
    marcar: (lote: LoteConAviso) => marcado.mutate(lote),
    /** El lote que se está marcando ahora. */
    marcando: marcado.isPending ? marcado.variables : null,
    /** El último lote marcado, para decir que ya quedó. */
    marcadoHace: marcado.isSuccess ? marcado.variables : null,
    /** El lote que no se pudo marcar y por qué. */
    fallo: marcado.isError ? { lote: marcado.variables, error: marcado.error } : null,
  }
}
