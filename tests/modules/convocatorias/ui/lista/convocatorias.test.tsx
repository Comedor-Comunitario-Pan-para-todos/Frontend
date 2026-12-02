import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarConvocatoriasMock, vaciarConvocatoriasMock } from '@/mocks/convocatorias.ts'
import { handlers } from '@/mocks/handlers.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const PRESIDENTE = 'mock-token.mock-2'

function abrir(ruta = '/convocatorias') {
  iniciarSesionDePrueba()
  return renderizarApp(ruta)
}

describe('convocatorias de la Coordinadora', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarConvocatoriasMock()
    servidor.use(...handlers)
  })

  it('se entra desde el menú', async () => {
    const usuario = userEvent.setup()
    abrir('/')
    const menu = await screen.findByRole('navigation', { name: 'Principal' })

    await usuario.click(await within(menu).findByRole('link', { name: 'Convocatorias' }))

    expect(await screen.findByRole('heading', { name: 'Convocatorias', level: 1 })).toBeVisible()
  })

  it('las muestra por día, con sus cupos y si ya están completas', async () => {
    abrir()

    const hoy = within(await screen.findByRole('region', { name: /^Hoy, / }))
    const tarde = hoy.getByRole('link', { name: /Tarde · Cierre y lavado/ })
    expect(tarde).toHaveTextContent('2:00 p. m. – 4:30 p. m.')
    expect(tarde).toHaveTextContent('3 de 3 cupos')
    expect(tarde).toHaveTextContent('Completa')

    const enTotal = screen.getAllByRole('region')
    expect(enTotal).toHaveLength(4)
    expect(screen.getAllByText('Faltan 2')).toHaveLength(2)
    expect(screen.getAllByText('Falta 1')).toHaveLength(2)
  })

  it('al tocar una se ve quién confirmó y quién canceló, con su motivo', async () => {
    const usuario = userEvent.setup()
    abrir()

    await usuario.click(await screen.findByRole('link', { name: /4 de 6 cupos/ }))

    expect(
      await screen.findByRole('heading', { name: 'Mañana · Preparación', level: 1 }),
    ).toBeVisible()
    const confirmaron = within(screen.getByRole('region', { name: 'Confirmaron (4)' }))
    expect(confirmaron.getByText('Carlos Restrepo')).toBeVisible()
    const cancelaron = within(screen.getByRole('region', { name: 'Cancelaron (1)' }))
    expect(cancelaron.getByText('Luz Dary Henao')).toBeVisible()
    expect(cancelaron.getByText('Ese día le cambiaron el turno en el trabajo.')).toBeVisible()
    expect(screen.queryByText(/@/)).not.toBeInTheDocument()

    await usuario.click(screen.getByRole('link', { name: 'Volver a Convocatorias' }))
    expect(await screen.findByRole('link', { name: 'Publicar convocatoria' })).toBeVisible()
  })

  it('si todavía no confirma nadie lo dice', async () => {
    const usuario = userEvent.setup()
    abrir()

    await usuario.click(await screen.findByRole('link', { name: /0 de 5 cupos/ }))

    expect(await screen.findByText('Todavía no ha confirmado nadie.')).toBeVisible()
    expect(screen.queryByRole('heading', { name: /^Cancelaron/ })).not.toBeInTheDocument()
  })

  it('sin convocatorias invita a publicar la primera', async () => {
    vaciarConvocatoriasMock()
    abrir()

    expect(await screen.findByText('Todavía no hay convocatorias')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Publicar convocatoria' })).toBeVisible()
  })

  it('si no carga se puede reintentar', async () => {
    const usuario = userEvent.setup()
    servidor.use(
      http.get('*/api/voluntariado/convocatorias', () => HttpResponse.error(), { once: true }),
    )
    abrir()
    expect(await screen.findByText('No se pudieron cargar las convocatorias')).toBeVisible()

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('region', { name: /^Hoy, / })).toBeVisible()
  })

  it('una convocatoria que no existe avisa que no se pudo cargar', async () => {
    abrir('/convocatorias/00000000-0000-4000-8000-000000000000')

    expect(await screen.findByText('No se pudo cargar la convocatoria')).toBeVisible()
  })

  it.each(['/convocatorias', '/convocatorias/nueva'])(
    'el Presidente de la JAC no entra a %s',
    async (ruta) => {
      iniciarSesionDePrueba(PRESIDENTE)
      renderizarApp(ruta)

      expect(await screen.findByText('403')).toBeVisible()
    },
  )
})
