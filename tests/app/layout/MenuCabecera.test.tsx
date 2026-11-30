import { fireEvent, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ChartColumn } from 'lucide-react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { servidor } from '../../mocks/servidor.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../renderizarApp.tsx'

// Mientras ninguna sección use el menú, se prueba con una opción que solo tiene la Coordinadora.
vi.mock('@/app/opcionesDeMenu.ts', () => ({
  OPCIONES_DE_MENU: [
    {
      ruta: '/reportes',
      nombre: 'Opción de prueba',
      descripcion: 'Descripción de la opción',
      permiso: 'reportes.ver',
      Icono: ChartColumn,
    },
  ],
}))

const COORDINADORA = 'mock-token.mock-1'
const VOLUNTARIO = 'mock-token.mock-3'

async function abrirMenu() {
  await userEvent.click(await screen.findByRole('button', { name: 'Abrir menú' }))
  return screen.getByRole('dialog', { name: 'Más opciones' })
}

describe('menú de la cabecera', () => {
  beforeEach(() => {
    localStorage.clear()
    servidor.use(...handlers)
  })

  it('sin opciones para su rol no aparece el ☰ y «Salir» sigue en la cabecera', async () => {
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/')

    expect(await screen.findByRole('button', { name: 'Salir' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Abrir menú' })).not.toBeInTheDocument()
    expect(screen.queryByRole('list', { name: 'Más' })).not.toBeInTheDocument()
  })

  it('con opciones, el ☰ abre un panel con las opciones y cerrar sesión', async () => {
    iniciarSesionDePrueba(COORDINADORA)
    renderizarApp('/')

    const boton = await screen.findByRole('button', { name: 'Abrir menú' })
    expect(boton).toHaveAttribute('aria-expanded', 'false')
    const panel = await abrirMenu()

    expect(boton).toHaveAttribute('aria-expanded', 'true')
    expect(within(panel).getByRole('link', { name: /Opción de prueba/ })).toHaveAttribute(
      'href',
      '/reportes',
    )
    expect(within(panel).getByRole('button', { name: 'Cerrar sesión' })).toBeInTheDocument()
  })

  it('al elegir una opción navega, cierra el panel y marca el ☰ como activo', async () => {
    iniciarSesionDePrueba(COORDINADORA)
    const enrutador = renderizarApp('/')

    const boton = await screen.findByRole('button', { name: 'Abrir menú' })
    expect(boton).not.toHaveAttribute('aria-current')
    const panel = await abrirMenu()
    await userEvent.click(within(panel).getByRole('link', { name: /Opción de prueba/ }))

    expect(enrutador.state.location.pathname).toBe('/reportes')
    await waitFor(() => expect(boton).toHaveAttribute('aria-current', 'true'))
    expect(boton).toHaveAttribute('aria-expanded', 'false')
  })

  it('se cierra con el botón Cerrar y con la tecla Escape', async () => {
    iniciarSesionDePrueba(COORDINADORA)
    renderizarApp('/')

    let panel = await abrirMenu()
    await userEvent.click(within(panel).getByRole('button', { name: 'Cerrar menú' }))
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )

    panel = await abrirMenu()
    fireEvent(panel, new Event('cancel', { cancelable: true }))
    expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute(
      'aria-expanded',
      'false',
    )
  })

  it('cerrar sesión desde el panel lleva al login', async () => {
    iniciarSesionDePrueba(COORDINADORA)
    renderizarApp('/')

    const panel = await abrirMenu()
    await userEvent.click(within(panel).getByRole('button', { name: 'Cerrar sesión' }))

    expect(await screen.findByRole('heading', { name: 'Iniciar sesión' })).toBeInTheDocument()
  })

  it('en portátil las opciones aparecen en el grupo «Más» de la barra lateral', async () => {
    iniciarSesionDePrueba(COORDINADORA)
    renderizarApp('/')

    const navegacion = await screen.findByRole('navigation', { name: 'Principal' })
    const mas = within(navegacion).getByRole('list', { name: 'Más' })

    expect(within(mas).getByRole('link', { name: 'Opción de prueba' })).toHaveAttribute(
      'href',
      '/reportes',
    )
  })
})
