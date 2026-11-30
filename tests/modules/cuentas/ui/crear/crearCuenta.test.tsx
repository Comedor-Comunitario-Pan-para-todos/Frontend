import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarCuentasMock } from '@/mocks/cuentas.ts'
import { handlers } from '@/mocks/handlers.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

async function abrirFormulario() {
  iniciarSesionDePrueba()
  renderizarApp('/cuentas')
  await screen.findByText('14 cuentas')
  await userEvent.click(screen.getByRole('button', { name: 'Crear cuenta' }))
  return screen.getByRole('dialog', { name: 'Crear cuenta' })
}

async function llenar(hoja: HTMLElement, correo = 'rosa.prueba@comedor.test') {
  const campos = within(hoja)
  await userEvent.type(campos.getByLabelText('Nombre completo'), 'Rosa Prueba')
  await userEvent.type(campos.getByLabelText('Correo electrónico'), correo)
  await userEvent.type(campos.getByLabelText('Contraseña temporal'), 'Temporal2026')
  await userEvent.click(campos.getByRole('radio', { name: /Donante/ }))
}

function enviar(hoja: HTMLElement) {
  return userEvent.click(within(hoja).getByRole('button', { name: 'Crear cuenta' }))
}

function estado() {
  return within(screen.getByRole('region', { name: 'Cuentas de usuario' })).getByRole('status')
}

describe('crear cuenta', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarCuentasMock()
    servidor.use(...handlers)
  })

  it('crea la cuenta, la confirma y la muestra primero en la lista', async () => {
    const hoja = await abrirFormulario()
    await llenar(hoja)

    await enviar(hoja)

    expect(await screen.findByText('Cuenta creada')).toBeInTheDocument()
    expect(
      screen.getByText('Rosa Prueba · Donante. Ya puede iniciar sesión con su correo.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Crear cuenta' })).not.toBeInTheDocument()
    await waitFor(() => expect(estado()).toHaveTextContent('15 cuentas'))
    const primera = within(screen.getByRole('region', { name: 'Cuentas de usuario' })).getAllByRole(
      'listitem',
    )[0]
    expect(primera).toHaveTextContent('Rosa Prueba')
    expect(primera).toHaveTextContent('Donante')
  })

  it('empieza con el rol de menor acceso y explica qué ve cada uno', async () => {
    const hoja = await abrirFormulario()

    expect(within(hoja).getByRole('radio', { name: /Voluntario/ })).toBeChecked()
    expect(within(hoja).getAllByRole('radio')).toHaveLength(4)
    expect(within(hoja).getByText(/Acceso completo: datos sensibles/)).toBeInTheDocument()
    expect(within(hoja).getByText(/cada rol ve datos distintos \(Ley 1581\)/)).toBeInTheDocument()
  })

  it('pide los datos que faltan sin enviar nada', async () => {
    const hoja = await abrirFormulario()

    await enviar(hoja)

    expect(
      await within(hoja).findByText('Escriba el nombre completo de la persona.'),
    ).toBeInTheDocument()
    expect(
      within(hoja).getByText('Revise el correo: debe verse como nombre@dominio.com.'),
    ).toBeInTheDocument()
    expect(
      within(hoja).getByText('La contraseña debe tener al menos 8 caracteres.'),
    ).toBeInTheDocument()
    expect(estado()).toHaveTextContent('14 cuentas')
  })

  it('un correo que ya existe se marca en su campo, aunque tenga mayúsculas', async () => {
    const hoja = await abrirFormulario()
    await llenar(hoja, 'Ana.Torres@comedor.test')

    await enviar(hoja)

    expect(
      await within(hoja).findByText('Ya existe una cuenta con este correo.'),
    ).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Correo electrónico')).toHaveFocus()
    expect(within(hoja).queryByText('No se creó la cuenta')).not.toBeInTheDocument()
  })

  it('si el servidor falla lo avisa y conserva lo escrito', async () => {
    servidor.use(
      http.post(
        '*/api/usuarios',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    const hoja = await abrirFormulario()
    await llenar(hoja)

    await enviar(hoja)

    expect(await within(hoja).findByText('No se creó la cuenta')).toBeInTheDocument()
    expect(within(hoja).getByText(/Lo que escribió sigue aquí\./)).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Nombre completo')).toHaveValue('Rosa Prueba')
    expect(within(hoja).getByRole('radio', { name: /Donante/ })).toBeChecked()
  })

  it('cancelar cierra el formulario sin crear nada', async () => {
    const hoja = await abrirFormulario()
    await llenar(hoja)

    await userEvent.click(within(hoja).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog', { name: 'Crear cuenta' })).not.toBeInTheDocument()
    expect(estado()).toHaveTextContent('14 cuentas')
  })
})
