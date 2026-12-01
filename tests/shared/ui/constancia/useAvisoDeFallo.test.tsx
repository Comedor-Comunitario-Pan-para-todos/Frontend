import { renderHook } from '@testing-library/react'
import type { ReactNode } from 'react'
import { describe, expect, it, vi } from 'vitest'
import {
  ContextoConstancia,
  type AccionesConstancia,
} from '@/shared/ui/constancia/contextoConstancia.ts'
import { useAvisoDeFallo } from '@/shared/ui/constancia/useAvisoDeFallo.ts'

const avisarFallo = vi.fn<AccionesConstancia['avisarFallo']>()
const cerrar = vi.fn<AccionesConstancia['cerrar']>()
const constancia: AccionesConstancia = {
  confirmar: vi.fn(),
  avisarFallo,
  pedirDecision: vi.fn(),
  cerrar,
}

function preparar() {
  vi.clearAllMocks()
  return renderHook(() => useAvisoDeFallo(), {
    wrapper: ({ children }: { readonly children: ReactNode }) => (
      <ContextoConstancia value={constancia}>{children}</ContextoConstancia>
    ),
  })
}

const FALLO = { titulo: 'No se guardó', reintentar: vi.fn() }

describe('useAvisoDeFallo', () => {
  it('retira el aviso al salir de la pantalla', () => {
    const { result, unmount } = preparar()
    result.current.avisar(FALLO)

    unmount()

    expect(cerrar).toHaveBeenCalledOnce()
  })

  it('sin aviso no cierra la constancia de otra pantalla', () => {
    const { result, unmount } = preparar()

    result.current.retirar()
    unmount()

    expect(cerrar).not.toHaveBeenCalled()
  })

  it('después de reintentar ya no hay qué retirar', () => {
    const { result, unmount } = preparar()
    result.current.avisar(FALLO)

    avisarFallo.mock.calls[0]?.[0].reintentar()
    unmount()

    expect(FALLO.reintentar).toHaveBeenCalledOnce()
    expect(cerrar).not.toHaveBeenCalled()
  })
})
