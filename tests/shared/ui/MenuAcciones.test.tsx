import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Pencil, UserCheck, UserX } from 'lucide-react'
import { describe, expect, it, vi } from 'vitest'
import { MenuAcciones, type OpcionMenu } from '@/shared/ui/MenuAcciones.tsx'

function renderizar(cargando = false) {
  const alEditar = vi.fn()
  const opciones: OpcionMenu[] = [
    { etiqueta: 'Editar', Icono: Pencil, alElegir: alEditar },
    { etiqueta: 'Desactivar', Icono: UserX, tono: 'peligro', alElegir: vi.fn() },
    { etiqueta: 'Reactivar', Icono: UserCheck, tono: 'exito', alElegir: vi.fn() },
  ]
  render(
    <>
      <MenuAcciones etiqueta="Acciones de Ana" opciones={opciones} cargando={cargando} />
      <p>Afuera</p>
    </>,
  )
  return { alEditar, boton: screen.getByRole('button', { name: 'Acciones de Ana' }) }
}

describe('MenuAcciones', () => {
  it('abre el menú con el foco en la primera opción', async () => {
    const { boton } = renderizar()
    expect(boton).toHaveAttribute('aria-expanded', 'false')

    await userEvent.click(boton)

    expect(boton).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByRole('menu', { name: 'Acciones de Ana' })).toBeInTheDocument()
    expect(screen.getByRole('menuitem', { name: 'Editar' })).toHaveFocus()
  })

  it('las flechas, Inicio y Fin recorren las opciones en círculo', async () => {
    const { boton } = renderizar()
    await userEvent.click(boton)

    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Desactivar' })).toHaveFocus()
    await userEvent.keyboard('{End}')
    expect(screen.getByRole('menuitem', { name: 'Reactivar' })).toHaveFocus()
    await userEvent.keyboard('{ArrowDown}')
    expect(screen.getByRole('menuitem', { name: 'Editar' })).toHaveFocus()
    await userEvent.keyboard('{ArrowUp}')
    expect(screen.getByRole('menuitem', { name: 'Reactivar' })).toHaveFocus()
    await userEvent.keyboard('{Home}')
    expect(screen.getByRole('menuitem', { name: 'Editar' })).toHaveFocus()
  })

  it('Escape cierra el menú y devuelve el foco al botón', async () => {
    const { boton } = renderizar()
    await userEvent.click(boton)

    await userEvent.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(boton).toHaveFocus()
  })

  it('elegir una opción la ejecuta y cierra el menú', async () => {
    const { alEditar, boton } = renderizar()
    await userEvent.click(boton)

    await userEvent.click(screen.getByRole('menuitem', { name: 'Editar' }))

    expect(alEditar).toHaveBeenCalledOnce()
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(boton).toHaveFocus()
  })

  it('un clic afuera lo cierra sin elegir nada', async () => {
    const { alEditar, boton } = renderizar()
    await userEvent.click(boton)

    await userEvent.click(screen.getByText('Afuera'))

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(alEditar).not.toHaveBeenCalled()
  })

  it('mientras carga no se puede abrir y lo anuncia', () => {
    const { boton } = renderizar(true)

    expect(boton).toBeDisabled()
    expect(boton).toHaveAttribute('aria-busy', 'true')
  })
})
