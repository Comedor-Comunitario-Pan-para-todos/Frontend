import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { crearDependencias } from '@/app/dependencias.ts'
import { reiniciarConvocatoriasMock } from '@/mocks/convocatorias.ts'
import { CLAVE_MOCK, handlers } from '@/mocks/handlers.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'

async function entrarComo(email: string) {
  const dependencias = crearDependencias({ apiBaseUrl: '/api' })
  await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
  return dependencias
}

/** El voluntario de prueba confirma el turno de hoy en la mañana y devuelve su id. */
async function confirmarElTurnoDeHoy() {
  const voluntario = await entrarComo('voluntario@comedor.test')
  const { convocatorias } = await voluntario.consultarConvocatoriasDelVoluntario()
  const deHoy = convocatorias.find(
    (c) => c.fecha === fechaDeHoy() && c.franja === 'MANANA_PREPARACION',
  )
  await voluntario.confirmarTurno(deHoy?.id ?? '')
  return deHoy?.id ?? ''
}

function abrirComoVoluntario(ruta: string) {
  localStorage.clear()
  iniciarSesionDePrueba(VOLUNTARIO)
  return renderizarApp(ruta)
}

describe('puesto del voluntario', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarConvocatoriasMock()
    servidor.use(...handlers)
  })

  it('sin turno hoy, el Inicio no muestra puesto', async () => {
    abrirComoVoluntario('/')

    expect(await screen.findByRole('region', { name: 'Convocatorias' })).toBeVisible()
    expect(screen.queryByText('Hoy le toca')).not.toBeInTheDocument()
    expect(screen.queryByText('Hoy tiene turno')).not.toBeInTheDocument()
  })

  it('con turno hoy y sin puesto, el Inicio dice que todavía no tiene', async () => {
    await confirmarElTurnoDeHoy()
    abrirComoVoluntario('/')

    const turno = within(await screen.findByRole('region', { name: 'Su turno de hoy' }))
    expect(turno.getByRole('heading', { name: 'Todavía no tiene puesto' })).toBeVisible()
    expect(turno.getByText(/La Coordinadora se lo asigna antes de empezar/)).toBeVisible()
  })

  it('con puesto, el Inicio dice qué le toca hoy', async () => {
    const idTurno = await confirmarElTurnoDeHoy()
    const coordinadora = await entrarComo('coordinadora@comedor.test')
    const { confirmadas } = await coordinadora.consultarDetalleDeConvocatoria(idTurno)
    const suya = confirmadas.find((c) => c.voluntario.id === 'mock-3')
    await coordinadora.asignarPuesto(suya?.id ?? '', 'LAVADO_MENAJE')
    abrirComoVoluntario('/')

    const puesto = within(await screen.findByRole('region', { name: 'Su puesto de hoy' }))
    expect(puesto.getByText('Hoy le toca')).toBeVisible()
    expect(puesto.getByRole('heading', { name: 'Lavado · Menaje y ollas' })).toBeVisible()
    expect(puesto.getByText(/Mañana · Preparación, 8:00 a. m./)).toBeVisible()
  })

  it('«Mis turnos» muestra el puesto de cada turno confirmado', async () => {
    const usuario = userEvent.setup()
    await confirmarElTurnoDeHoy()
    abrirComoVoluntario('/convocatorias')
    await usuario.click(await screen.findByRole('radio', { name: /^Mis turnos/ }))

    const [deHoy, delOtroDia] = await screen.findAllByRole('article')
    expect(await within(deHoy).findByText('Sin puesto')).toBeVisible()
    expect(within(delOtroDia).getByText('Su puesto:')).toBeVisible()
    expect(within(delOtroDia).getByText('Servido')).toBeVisible()
  })

  it('si los puestos no cargan, «Mis turnos» se ve igual sin ellos', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.get('*/api/voluntariado/asignaciones', () => HttpResponse.error()))
    abrirComoVoluntario('/convocatorias')
    await usuario.click(await screen.findByRole('radio', { name: /^Mis turnos/ }))

    expect(await screen.findByRole('button', { name: /^Cancelar mi turno/ })).toBeVisible()
    expect(screen.queryByText('Su puesto:')).not.toBeInTheDocument()
  })
})
