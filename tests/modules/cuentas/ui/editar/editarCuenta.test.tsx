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

async function editar(nombre: string) {
  await userEvent.click(screen.getByRole('button', { name: `Acciones de ${nombre}` }))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Editar' }))
  return screen.getByRole('dialog', { name: 'Editar cuenta' })
}

function filaDe(nombre: string) {
  return within(screen.getByRole('region', { name: 'Cuentas de usuario' }))
    .getAllByRole('listitem')
    .find((fila) => fila.textContent.includes(nombre))!
}

function guardar(hoja: HTMLElement) {
  return userEvent.click(within(hoja).getByRole('button', { name: 'Guardar cambios' }))
}

describe('editar cuenta', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarCuentasMock()
    servidor.use(...handlers)
  })

  it('muestra los datos actuales y guarda el rol nuevo', async () => {
    await abrirCuentas()
    const hoja = await editar('Ana Torres')
    expect(within(hoja).getByLabelText('Nombre completo')).toHaveValue('Ana Torres')
    expect(within(hoja).getByLabelText('Correo electrónico')).toHaveValue('ana.torres@comedor.test')
    expect(within(hoja).getByRole('radio', { name: /Coordinadora/ })).toBeChecked()
    expect(within(hoja).queryByLabelText('Contraseña temporal')).not.toBeInTheDocument()

    await userEvent.click(within(hoja).getByRole('radio', { name: /Presidente JAC/ }))
    await guardar(hoja)

    expect(await screen.findByText('Cambios guardados')).toBeInTheDocument()
    expect(screen.getByText('Ana Torres · Presidente JAC.')).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Editar cuenta' })).not.toBeInTheDocument()
    await waitFor(() => expect(filaDe('Ana Torres')).toHaveTextContent('Presidente JAC'))
  })

  it('en la cuenta propia se editan los datos pero el rol queda fijo', async () => {
    await abrirCuentas()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await userEvent.click(
      await screen.findByRole('button', { name: 'Acciones de Coordinación de Prueba' }),
    )
    await userEvent.click(screen.getByRole('menuitem', { name: 'Editar mis datos' }))
    const hoja = screen.getByRole('dialog', { name: 'Editar cuenta' })

    expect(within(hoja).queryAllByRole('radio')).toHaveLength(0)
    expect(within(hoja).getByText('No puede cambiar su propio rol.')).toBeInTheDocument()
    expect(within(hoja).queryByText(/Ley 1581/)).not.toBeInTheDocument()

    const nombre = within(hoja).getByLabelText('Nombre completo')
    await userEvent.clear(nombre)
    await userEvent.type(nombre, 'Coordinación General')
    await guardar(hoja)

    expect(await screen.findByText('Coordinación General · Coordinadora.')).toBeInTheDocument()
    await waitFor(() => expect(filaDe('(usted)')).toHaveTextContent('Coordinación General'))
  })

  it('un correo que ya tiene otra cuenta se marca en su campo', async () => {
    await abrirCuentas()
    const hoja = await editar('Ana Torres')
    const correo = within(hoja).getByLabelText('Correo electrónico')
    await userEvent.clear(correo)
    await userEvent.type(correo, 'marta.gomez@comedor.test')

    await guardar(hoja)

    expect(
      await within(hoja).findByText('Ya existe una cuenta con este correo.'),
    ).toBeInTheDocument()
    expect(correo).toHaveFocus()
  })

  it('si el servidor rechaza el cambio muestra su motivo y conserva lo elegido', async () => {
    servidor.use(
      http.patch(
        '*/api/usuarios/:id',
        () =>
          HttpResponse.json(
            {
              statusCode: 409,
              message: 'Debe existir al menos una COORDINADORA activa en el sistema',
              error: 'Conflict',
            },
            { status: 409 },
          ),
        { once: true },
      ),
    )
    await abrirCuentas()
    const hoja = await editar('Ana Torres')
    await userEvent.click(within(hoja).getByRole('radio', { name: /Voluntario/ }))

    await guardar(hoja)

    expect(await within(hoja).findByText('No se guardaron los cambios')).toBeInTheDocument()
    expect(
      within(hoja).getByText(/Debe existir al menos una COORDINADORA activa en el sistema/),
    ).toBeInTheDocument()
    expect(within(hoja).getByRole('radio', { name: /Voluntario/ })).toBeChecked()
  })

  it('guardar sin cambios cierra la hoja sin confirmar nada', async () => {
    await abrirCuentas()
    const hoja = await editar('Ana Torres')

    await guardar(hoja)

    await waitFor(() =>
      expect(screen.queryByRole('dialog', { name: 'Editar cuenta' })).not.toBeInTheDocument(),
    )
    expect(screen.queryByText('Cambios guardados')).not.toBeInTheDocument()
  })

  it('cancelar descarta lo escrito', async () => {
    await abrirCuentas()
    const hoja = await editar('Ana Torres')
    await userEvent.type(within(hoja).getByLabelText('Nombre completo'), ' Ríos')

    await userEvent.click(within(hoja).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog', { name: 'Editar cuenta' })).not.toBeInTheDocument()
    expect(filaDe('Ana Torres')).not.toHaveTextContent('Ríos')
  })
})
