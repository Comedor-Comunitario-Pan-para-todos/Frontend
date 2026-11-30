import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarBeneficiariosMock } from '@/mocks/beneficiarios.ts'
import { reiniciarCuentasMock } from '@/mocks/cuentas.ts'
import { reiniciarExcepcionesMock } from '@/mocks/excepciones.ts'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarTurnosMock } from '@/mocks/turnos.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'
const RUTA = '*/api/excepciones-entrega'

function paginaVacia() {
  return HttpResponse.json({ data: [], meta: { total: 0, page: 1, limit: 100, totalPages: 1 } })
}

async function verExcepciones() {
  const usuario = userEvent.setup()
  iniciarSesionDePrueba(VOLUNTARIO)
  renderizarApp('/turnos')
  await usuario.click(await screen.findByRole('radio', { name: /^Excepciones/ }))
  return usuario
}

describe('lista de excepciones de hoy', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarBeneficiariosMock()
    reiniciarCuentasMock()
    reiniciarTurnosMock()
    reiniciarExcepcionesMock()
    servidor.use(...handlers)
  })

  it('al abrir se ven los turnos y cuántas excepciones van', async () => {
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/turnos')

    expect(await screen.findByRole('radio', { name: 'Turnos (3)' })).toBeChecked()
    expect(await screen.findByRole('radio', { name: 'Excepciones (1)' })).not.toBeChecked()
    expect(screen.getByRole('list', { name: 'Turnos entregados hoy' })).toBeVisible()
    expect(screen.queryByRole('list', { name: 'Excepciones de hoy' })).not.toBeInTheDocument()
  })

  it('muestra qué se entregó, por qué, quién lo autorizó y el turno', async () => {
    await verExcepciones()

    const lista = await screen.findByRole('list', { name: 'Excepciones de hoy' })
    const [fila] = within(lista).getAllByRole('listitem')
    for (const texto of [
      '#003',
      'Luz Dary Cardona Marín',
      'Mercado para llevar · 1 mercado',
      'Familia numerosa, con cinco niños en casa.',
      'Autorizó Coordinación de Prueba',
    ]) {
      expect(within(fila!).getByText(texto)).toBeVisible()
    }
    expect(screen.queryByRole('list', { name: 'Turnos entregados hoy' })).not.toBeInTheDocument()
  })

  it('cuando no hay, dice desde dónde se registran', async () => {
    servidor.use(http.get(RUTA, paginaVacia))
    await verExcepciones()

    expect(await screen.findByText('Todavía no hay excepciones hoy.')).toBeVisible()
    expect(screen.getByText('Se registran desde el turno de cada persona.')).toBeVisible()
    expect(screen.getByRole('radio', { name: 'Excepciones (0)' })).toBeChecked()
  })

  it('si no carga, muestra el error y la vuelve a pedir', async () => {
    servidor.use(
      http.get(RUTA, () => HttpResponse.json({ message: 'caído' }, { status: 500 }), {
        once: true,
      }),
    )
    const usuario = await verExcepciones()

    expect(await screen.findByText('No pudimos cargar las excepciones de hoy')).toBeVisible()
    expect(screen.getByRole('radio', { name: 'Excepciones' })).toBeChecked()
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('list', { name: 'Excepciones de hoy' })).toBeVisible()
  })
})
