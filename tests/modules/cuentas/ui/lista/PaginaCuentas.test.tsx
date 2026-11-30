import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarCuentasMock } from '@/mocks/cuentas.ts'
import { handlers } from '@/mocks/handlers.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'

async function abrirCuentas() {
  iniciarSesionDePrueba()
  renderizarApp('/cuentas')
  await screen.findByText('14 cuentas')
}

function region() {
  return screen.getByRole('region', { name: 'Cuentas de usuario' })
}

function estado() {
  return within(region()).getByRole('status')
}

function filas() {
  return within(region()).queryAllByRole('listitem')
}

async function buscar(texto: string) {
  await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar cuenta' }), texto, {
    delay: null,
  })
}

describe('gestión de usuarios', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarCuentasMock()
    servidor.use(...handlers)
  })

  it('muestra las cuentas más recientes con su rol y su estado', async () => {
    await abrirCuentas()

    expect(
      screen.getByRole('heading', { name: 'Gestión de usuarios', level: 1 }),
    ).toBeInTheDocument()
    expect(filas()).toHaveLength(10)
    expect(filas()[0]).toHaveTextContent('Fruver El Paisa')
    expect(filas()[0]).toHaveTextContent('Donante')
    expect(filas()[0]).toHaveTextContent('Activa')
    expect(filas()[1]).toHaveTextContent('Panadería La Espiga')
    expect(filas()[1]).toHaveTextContent('Inactiva')
  })

  it('pasa de página y marca la cuenta propia', async () => {
    await abrirCuentas()
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))

    await waitFor(() => expect(filas()).toHaveLength(4))
    const propias = filas().filter((fila) => fila.textContent.includes('(usted)'))
    expect(propias).toHaveLength(1)
    expect(propias[0]).toHaveTextContent('Coordinación de Prueba')
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled()
  })

  it('busca por nombre o correo y vuelve a la primera página', async () => {
    await abrirCuentas()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await waitFor(() => expect(filas()).toHaveLength(4))

    await buscar('comedor.test')

    await waitFor(() => expect(estado()).toHaveTextContent('11 cuentas'))
    expect(filas()).toHaveLength(10)
    expect(screen.getByText(/Página/)).toHaveTextContent('Página 1 de 2')
  })

  it('avisa cuando ninguna cuenta coincide con la búsqueda', async () => {
    await abrirCuentas()

    await buscar('zzz')

    await waitFor(() => expect(estado()).toHaveTextContent('No hay cuentas con «zzz».'))
    expect(filas()).toHaveLength(0)
  })

  it('borrar la búsqueda muestra de nuevo todas las cuentas', async () => {
    await abrirCuentas()
    await buscar('torres')
    await waitFor(() => expect(estado()).toHaveTextContent(/^1 cuenta$/))

    await userEvent.click(screen.getByRole('button', { name: 'Borrar la búsqueda' }))

    await waitFor(() => expect(estado()).toHaveTextContent('14 cuentas'))
    expect(screen.getByRole('searchbox', { name: 'Buscar cuenta' })).toHaveFocus()
  })

  it('filtra por rol y estado y vuelve a la primera página', async () => {
    await abrirCuentas()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await waitFor(() => expect(filas()).toHaveLength(4))

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rol' }), 'Voluntario')

    await waitFor(() => expect(estado()).toHaveTextContent('7 cuentas'))
    expect(filas()).toHaveLength(7)

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estado' }), 'Inactivas')

    await waitFor(() => expect(estado()).toHaveTextContent(/^1 cuenta$/))
    expect(filas()[0]).toHaveTextContent('Usuario Inactivo')
  })

  it('sin cuentas con los filtros deja quitarlos', async () => {
    await abrirCuentas()
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Rol' }), 'Coordinadora')
    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estado' }), 'Inactivas')
    await waitFor(() => expect(estado()).toHaveTextContent('No hay cuentas con estos filtros.'))

    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }))

    await waitFor(() => expect(estado()).toHaveTextContent('14 cuentas'))
    expect(screen.getByRole('combobox', { name: 'Rol' })).toHaveValue('')
    expect(screen.getByRole('combobox', { name: 'Estado' })).toHaveValue('todas')
    expect(screen.queryByRole('button', { name: 'Quitar filtros' })).not.toBeInTheDocument()
  })

  it('filtrar solo por estado también cuenta como filtro', async () => {
    await abrirCuentas()
    await buscar('fruver')
    await waitFor(() => expect(estado()).toHaveTextContent(/^1 cuenta$/))

    await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estado' }), 'Inactivas')

    await waitFor(() => expect(estado()).toHaveTextContent('No hay cuentas con estos filtros.'))
    expect(screen.getByRole('button', { name: 'Quitar filtros' })).toBeInTheDocument()
  })

  it('una búsqueda sin resultados no ofrece quitar filtros', async () => {
    await abrirCuentas()

    await buscar('zzz')

    await waitFor(() => expect(estado()).toHaveTextContent('No hay cuentas con «zzz».'))
    expect(screen.queryByRole('button', { name: 'Quitar filtros' })).not.toBeInTheDocument()
  })

  it('si falla la carga lo avisa y deja reintentar', async () => {
    servidor.use(
      http.get(
        '*/api/usuarios',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    iniciarSesionDePrueba()
    renderizarApp('/cuentas')

    expect(await screen.findByText('No se pudieron cargar las cuentas')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('14 cuentas')).toBeInTheDocument()
  })

  it('la Coordinadora llega desde el menú de la cabecera', async () => {
    iniciarSesionDePrueba()
    const enrutador = renderizarApp('/')
    await screen.findByRole('heading', { name: 'Inicio' })

    await userEvent.click(screen.getByRole('button', { name: 'Abrir menú' }))
    await userEvent.click(
      within(screen.getByRole('dialog')).getByRole('link', { name: /Gestión de usuarios/ }),
    )

    expect(await screen.findByText('14 cuentas')).toBeInTheDocument()
    expect(enrutador.state.location.pathname).toBe('/cuentas')
    await waitFor(() =>
      expect(screen.getByRole('button', { name: 'Abrir menú' })).toHaveAttribute(
        'aria-current',
        'true',
      ),
    )
  })

  it('otro rol que entra por la dirección ve que no tiene acceso', async () => {
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/cuentas')

    expect(
      await screen.findByText('Esta sección no está habilitada para su perfil'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Gestión de usuarios' })).not.toBeInTheDocument()
  })
})
