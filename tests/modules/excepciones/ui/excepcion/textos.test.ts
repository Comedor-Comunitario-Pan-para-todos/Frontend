import { describe, expect, it } from 'vitest'
import { textoDeEntrega } from '@/modules/excepciones/ui/excepcion/textos.ts'

describe('textoDeEntrega', () => {
  it.each([
    [{ tipo: 'RACION_EXTRA', cantidad: 1 }, 'Ración extra · 1 ración'],
    [{ tipo: 'RACION_EXTRA', cantidad: 3 }, 'Ración extra · 3 raciones'],
    [{ tipo: 'MERCADO_LLEVAR', cantidad: 1 }, 'Mercado para llevar · 1 mercado'],
    [{ tipo: 'MERCADO_LLEVAR', cantidad: 2 }, 'Mercado para llevar · 2 mercados'],
  ] as const)('%o se lee «%s»', (entrega, texto) => {
    expect(textoDeEntrega(entrega)).toBe(texto)
  })
})
