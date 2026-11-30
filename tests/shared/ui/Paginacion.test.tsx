import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { Paginacion } from '@/shared/ui/Paginacion.tsx'

function renderizar(pagina: number, totalPaginas: number) {
  const alCambiar = vi.fn()
  render(
    <Paginacion
      etiqueta="Páginas de lotes"
      pagina={pagina}
      totalPaginas={totalPaginas}
      alCambiar={alCambiar}
    />,
  )
  return alCambiar
}

describe('Paginacion', () => {
  it('se nombra con la etiqueta y dice en qué página está', () => {
    renderizar(2, 3)

    expect(screen.getByRole('navigation', { name: 'Páginas de lotes' })).toHaveTextContent(
      'Página 2 de 3',
    )
  })

  it('con una sola página no se muestra', () => {
    renderizar(1, 1)

    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })

  it('avanza y retrocede una página', async () => {
    const alCambiar = renderizar(2, 3)

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await userEvent.click(screen.getByRole('button', { name: 'Anterior' }))

    expect(alCambiar.mock.calls).toEqual([[3], [1]])
  })

  it('no deja salir del rango', () => {
    renderizar(1, 2)

    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeEnabled()
  })

  it('en la última página no deja avanzar', () => {
    renderizar(2, 2)

    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })
})
