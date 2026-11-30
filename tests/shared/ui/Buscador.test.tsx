import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { Buscador } from '@/shared/ui/Buscador.tsx'

function BuscadorDePrueba({ inicial = '' }: { readonly inicial?: string }) {
  const [valor, setValor] = useState(inicial)
  return (
    <Buscador
      etiqueta="Buscar insumo"
      placeholder="Nombre del insumo"
      valor={valor}
      alCambiar={setValor}
    />
  )
}

describe('Buscador', () => {
  it('se nombra con la etiqueta y muestra la pista', () => {
    render(<BuscadorDePrueba />)

    expect(screen.getByRole('searchbox', { name: 'Buscar insumo' })).toHaveAttribute(
      'placeholder',
      'Nombre del insumo',
    )
  })

  it('entrega lo que se escribe', async () => {
    render(<BuscadorDePrueba />)

    await userEvent.type(screen.getByRole('searchbox'), 'arroz')

    expect(screen.getByRole('searchbox')).toHaveValue('arroz')
  })

  it('el botón de borrar solo aparece con texto, borra y devuelve el foco', async () => {
    render(<BuscadorDePrueba inicial="arroz" />)

    await userEvent.click(screen.getByRole('button', { name: 'Borrar la búsqueda' }))

    expect(screen.getByRole('searchbox')).toHaveValue('')
    expect(screen.getByRole('searchbox')).toHaveFocus()
    expect(screen.queryByRole('button', { name: 'Borrar la búsqueda' })).not.toBeInTheDocument()
  })
})
