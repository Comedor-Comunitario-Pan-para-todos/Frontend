import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { CampoSeleccion } from '@/shared/ui/CampoSeleccion.tsx'

const OPCIONES = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'activas', etiqueta: 'Activas' },
]

describe('CampoSeleccion', () => {
  it('asocia la etiqueta con la lista y muestra sus opciones', () => {
    render(<CampoSeleccion etiqueta="Estado" opciones={OPCIONES} />)

    const lista = screen.getByRole('combobox', { name: 'Estado' })
    expect(lista).toHaveValue('todas')
    expect(screen.getAllByRole('option').map((opcion) => opcion.textContent)).toEqual([
      'Todas',
      'Activas',
    ])
  })

  it('avisa la opción elegida', async () => {
    const alCambiar = vi.fn()
    render(<CampoSeleccion etiqueta="Estado" opciones={OPCIONES} onChange={alCambiar} />)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estado' }), 'Activas')

    expect(alCambiar).toHaveBeenCalledWith(
      expect.objectContaining({ target: expect.objectContaining({ value: 'activas' }) }),
    )
  })

  it('respeta el id indicado', () => {
    render(<CampoSeleccion etiqueta="Estado" opciones={OPCIONES} id="estado" />)

    expect(screen.getByRole('combobox', { name: 'Estado' })).toHaveAttribute('id', 'estado')
  })

  it('une la ayuda con la lista', () => {
    render(<CampoSeleccion etiqueta="Estado" opciones={OPCIONES} ayuda="Elija uno." />)

    const lista = screen.getByRole('combobox', { name: 'Estado' })
    expect(lista).toHaveAccessibleDescription('Elija uno.')
    expect(lista).not.toBeInvalid()
  })

  it('el error reemplaza a la ayuda y marca la lista', () => {
    render(
      <CampoSeleccion etiqueta="Estado" opciones={OPCIONES} ayuda="Elija uno." error="Falta." />,
    )

    const lista = screen.getByRole('combobox', { name: 'Estado' })
    expect(lista).toBeInvalid()
    expect(lista).toHaveAccessibleDescription('Falta.')
    expect(screen.queryByText('Elija uno.')).not.toBeInTheDocument()
  })
})
