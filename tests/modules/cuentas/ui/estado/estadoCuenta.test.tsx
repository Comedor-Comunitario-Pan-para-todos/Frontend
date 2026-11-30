import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarCuentasMock } from '@/mocks/cuentas.ts'
import { handlers } from '@/mocks/handlers.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

async function abrirCuentas() {
  iniciarSesionDePrueba()
  renderizarApp('/cuentas')
  await screen.findByText('14 cuentas')
}

function filaDe(nombre: string) {
  return within(screen.getByRole('region', { name: 'Cuentas de usuario' }))
    .getAllByRole('listitem')
    .find((fila) => fila.textContent.includes(nombre))!
}

async function abrirAcciones(nombre: string) {
  await userEvent.click(screen.getByRole('button', { name: `Acciones de ${nombre}` }))
  return screen.getByRole('menu', { name: `Acciones de ${nombre}` })
}

async function opcionesDe(nombre: string) {
  const menu = await abrirAcciones(nombre)
  const nombres = within(menu)
    .getAllByRole('menuitem')
    .map((opcion) => opcion.textContent)
  await userEvent.keyboard('{Escape}')
  return nombres
}

async function elegir(nombre: string, opcion: string) {
  const menu = await abrirAcciones(nombre)
  await userEvent.click(within(menu).getByRole('menuitem', { name: opcion }))
}

async function pedirDesactivar(nombre: string) {
  await elegir(nombre, 'Desactivar')
  return screen.getByRole('dialog', { name: 'Desactivar cuenta' })
}

function rechazarUnaVez(ruta: string, estado: number, mensaje: string) {
  servidor.use(
    http.patch(
      ruta,
      () => HttpResponse.json({ statusCode: estado, message: mensaje }, { status: estado }),
      {
        once: true,
      },
    ),
  )
}

describe('estado de la cuenta', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarCuentasMock()
    servidor.use(...handlers)
  })

  it('desactivar pide confirmación y deja la cuenta inactiva', async () => {
    await abrirCuentas()
    const hoja = await pedirDesactivar('Carlos Restrepo')
    expect(within(hoja).getByText(/carlos\.restrepo@comedor\.test/)).toBeInTheDocument()

    await userEvent.click(within(hoja).getByRole('button', { name: 'Desactivar cuenta' }))

    expect(await screen.findByText('Cuenta desactivada')).toBeInTheDocument()
    expect(
      screen.getByText('Carlos Restrepo ya no puede iniciar sesión. Su historial se conserva.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Desactivar cuenta' })).not.toBeInTheDocument()
    await waitFor(() => expect(filaDe('Carlos Restrepo')).toHaveTextContent('Inactiva'))
    expect(await opcionesDe('Carlos Restrepo')).toEqual(['Editar', 'Reactivar'])
  })

  it('cancelar no cambia nada', async () => {
    await abrirCuentas()
    const hoja = await pedirDesactivar('Carlos Restrepo')

    await userEvent.click(within(hoja).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog', { name: 'Desactivar cuenta' })).not.toBeInTheDocument()
    expect(screen.queryByText('Cuenta desactivada')).not.toBeInTheDocument()
    expect(filaDe('Carlos Restrepo')).toHaveTextContent('Activa')
  })

  it('si el servidor rechaza la desactivación muestra su motivo en la hoja', async () => {
    rechazarUnaVez(
      '*/api/usuarios/:id/desactivar',
      409,
      'Debe existir al menos una COORDINADORA activa en el sistema',
    )
    await abrirCuentas()
    const hoja = await pedirDesactivar('Ana Torres')

    await userEvent.click(within(hoja).getByRole('button', { name: 'Desactivar cuenta' }))

    expect(await within(hoja).findByText('No se desactivó la cuenta')).toBeInTheDocument()
    expect(
      within(hoja).getByText(/Debe existir al menos una COORDINADORA activa en el sistema/),
    ).toBeInTheDocument()
    expect(filaDe('Ana Torres')).toHaveTextContent('Activa')
  })

  it('reactivar devuelve el acceso sin pedir confirmación', async () => {
    await abrirCuentas()

    await elegir('Jorge Ramírez', 'Reactivar')

    expect(await screen.findByText('Cuenta reactivada')).toBeInTheDocument()
    expect(screen.getByText('Jorge Ramírez ya puede iniciar sesión otra vez.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await waitFor(() => expect(filaDe('Jorge Ramírez')).toHaveTextContent('Activa'))
    expect(await opcionesDe('Jorge Ramírez')).toEqual(['Editar', 'Desactivar'])
  })

  it('mientras reactiva, el menú de esa fila muestra que está ocupado', async () => {
    let responder = () => {}
    servidor.use(
      http.patch(
        '*/api/usuarios/:id/activar',
        async () => {
          await new Promise<void>((resolver) => (responder = resolver))
          return HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 })
        },
        { once: true },
      ),
    )
    await abrirCuentas()

    await elegir('Jorge Ramírez', 'Reactivar')

    const acciones = screen.getByRole('button', { name: 'Acciones de Jorge Ramírez' })
    await waitFor(() => expect(acciones).toHaveAttribute('aria-busy', 'true'))
    responder()
    await waitFor(() => expect(acciones).not.toHaveAttribute('aria-busy'))
  })

  it('si la reactivación falla se puede reintentar', async () => {
    rechazarUnaVez('*/api/usuarios/:id/activar', 500, 'Error interno')
    await abrirCuentas()

    await elegir('Jorge Ramírez', 'Reactivar')

    expect(await screen.findByText('No se reactivó la cuenta')).toBeInTheDocument()
    expect(screen.getByText(/^Jorge Ramírez: /)).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))
    expect(await screen.findByText('Cuenta reactivada')).toBeInTheDocument()
  })

  it('la cuenta propia no se puede desactivar', async () => {
    await abrirCuentas()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await screen.findByRole('button', { name: 'Acciones de Coordinación de Prueba' })

    expect(await opcionesDe('Coordinación de Prueba')).toEqual(['Editar mis datos'])
  })
})
