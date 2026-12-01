import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarConvocatoriasMock, vaciarConvocatoriasMock } from '@/mocks/convocatorias.ts'
import { handlers } from '@/mocks/handlers.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'

describe('acceso a las convocatorias desde el Inicio', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarConvocatoriasMock()
    servidor.use(...handlers)
  })

  it('dice cuántos turnos tienen cupo y cuál es el próximo del voluntario', async () => {
    const usuario = userEvent.setup()
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/')

    const acceso = within(await screen.findByRole('region', { name: 'Convocatorias' }))
    expect(acceso.getByText('Hay 3 turnos con cupo.')).toBeVisible()
    expect(acceso.getByText(/^Su próximo turno: .+, 8:00 a. m.$/)).toBeVisible()

    await usuario.click(acceso.getByRole('link', { name: 'Ver convocatorias' }))
    expect(await screen.findByRole('heading', { name: 'Convocatorias', level: 1 })).toBeVisible()
  })

  it('sin convocatorias no aparece', async () => {
    vaciarConvocatoriasMock()
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/')

    await screen.findByRole('region', { name: 'Su guía de inducción' })
    expect(screen.queryByRole('region', { name: 'Convocatorias' })).not.toBeInTheDocument()
  })

  it('la Coordinadora no la ve', async () => {
    iniciarSesionDePrueba()
    renderizarApp('/')

    await screen.findByRole('heading', { name: 'Inicio' })
    expect(screen.queryByRole('region', { name: 'Convocatorias' })).not.toBeInTheDocument()
  })
})
