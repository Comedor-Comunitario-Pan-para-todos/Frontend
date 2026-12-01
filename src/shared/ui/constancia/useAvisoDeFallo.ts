import { useCallback, useEffect, useRef } from 'react'
import { useConstancia, type AccionesConstancia } from './contextoConstancia.ts'

/**
 * Aviso de fallo con «Reintentar» que se puede retirar: al salir de la pantalla se va solo, porque
 * reintentaría algo que ya no se está viendo.
 */
export function useAvisoDeFallo() {
  const constancia = useConstancia()
  const visible = useRef(false)

  const avisar = useCallback(
    ({ reintentar, ...mensaje }: Parameters<AccionesConstancia['avisarFallo']>[0]) => {
      visible.current = true
      constancia.avisarFallo({
        ...mensaje,
        reintentar: () => {
          visible.current = false
          reintentar()
        },
      })
    },
    [constancia],
  )

  const retirar = useCallback(() => {
    if (!visible.current) return
    visible.current = false
    constancia.cerrar()
  }, [constancia])

  useEffect(() => retirar, [retirar])

  return { avisar, retirar }
}
