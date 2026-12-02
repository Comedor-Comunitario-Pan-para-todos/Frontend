import { render } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { EstadoDeLote } from '@/modules/inventario/domain/estadoDeLote.ts'
import { IndicadorVencimiento } from '@/modules/inventario/ui/lote/IndicadorVencimiento.tsx'

const HOY = '2026-11-29'

function indicador(fechaVencimiento: string, estado: EstadoDeLote = 'DISPONIBLE') {
  const { container } = render(
    <IndicadorVencimiento lote={{ estado, fechaVencimiento }} hoy={HOY} />,
  )
  return container.firstElementChild as HTMLElement
}

describe('IndicadorVencimiento', () => {
  it.each([
    ['2026-11-20', 'Venció hace 9 días', 'text-danger'],
    ['2026-11-28', 'Venció ayer', 'text-danger'],
    ['2026-11-29', 'Vence hoy', 'text-danger'],
    ['2026-11-30', 'Vence mañana', 'text-danger'],
    ['2026-12-02', 'Vence en 3 días', 'text-danger'],
    ['2026-12-03', 'Vence en 4 días', 'text-warning'],
    ['2026-12-14', 'Vence en 15 días', 'text-warning'],
    ['2026-12-15', 'Vence en 16 días', 'text-success'],
  ])('un lote que vence el %s dice «%s» en %s', (fecha, texto, color) => {
    const elemento = indicador(fecha)

    expect(elemento).toHaveTextContent(texto)
    expect(elemento).toHaveClass(color)
  })

  it('cada nivel lleva un ícono además del color y el texto', () => {
    for (const fecha of ['2026-11-20', '2026-11-30', '2026-12-10', '2027-06-01']) {
      expect(indicador(fecha).querySelector('svg[aria-hidden="true"]')).not.toBeNull()
    }
  })

  it.each([
    ['AGOTADO', 'Agotado'],
    ['DESCARTADO', 'Descartado'],
  ] as const)('un lote %s no muestra el vencimiento', (estado, texto) => {
    const elemento = indicador('2026-11-20', estado)

    expect(elemento).toHaveTextContent(texto)
    expect(elemento).not.toHaveTextContent('Venció')
    expect(elemento).toHaveClass('text-ink-secondary')
  })

  it.each([
    ['2026-11-27', 'Bloqueado: venció hace 2 días'],
    ['2026-11-29', 'Bloqueado: vence hoy'],
    // El servidor lo bloquea desde las 7 p. m. de la víspera (compara con la medianoche UTC).
    ['2026-11-30', 'Bloqueado: vence mañana'],
  ])('un lote bloqueado que vence el %s dice «%s» en rojo y con candado', (fecha, texto) => {
    const elemento = indicador(fecha, 'BLOQUEADO')

    expect(elemento).toHaveTextContent(texto)
    expect(elemento).toHaveClass('text-danger')
    expect(elemento.querySelector('svg.lucide-lock')).not.toBeNull()
  })

  it('un lote que el servidor marcó vencido se lee por su fecha', () => {
    expect(indicador('2026-11-28', 'VENCIDO')).toHaveTextContent('Venció ayer')
  })
})
