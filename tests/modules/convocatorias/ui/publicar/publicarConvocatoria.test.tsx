import { fireEvent, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { reiniciarConvocatoriasMock } from '@/mocks/convocatorias.ts'
import { handlers } from '@/mocks/handlers.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const RUTA_API = '*/api/voluntariado/convocatorias'

type Usuario = ReturnType<typeof userEvent.setup>

async function abrir() {
  iniciarSesionDePrueba()
  const enrutador = renderizarApp('/convocatorias/nueva')
  await screen.findByRole('heading', { name: 'Publicar convocatoria', level: 1 })
  return enrutador
}

function elegir(etiqueta: string, valor: string) {
  fireEvent.change(screen.getByLabelText(etiqueta), { target: { value: valor } })
}

async function diligenciar(usuario: Usuario, fecha = '2099-01-10') {
  elegir('Fecha', fecha)
  await usuario.click(screen.getByRole('radio', { name: 'Mediodía · Servicio' }))
  elegir('Hora de inicio', '11:00')
  elegir('Hora de fin', '14:00')
  await usuario.click(screen.getByRole('button', { name: 'Agregar uno' }))
}

async function revisar(usuario: Usuario) {
  await usuario.click(screen.getByRole('button', { name: 'Revisar convocatoria' }))
}

async function confirmar(usuario: Usuario) {
  const hoja = within(await screen.findByRole('dialog', { name: '¿Publicar esta convocatoria?' }))
  await usuario.click(hoja.getByRole('button', { name: 'Publicar convocatoria' }))
}

/** Espía lo que se publica sin responderlo: lo sigue atendiendo el mock. */
function espiarPublicaciones() {
  const publicadas = vi.fn()
  servidor.use(
    http.post(RUTA_API, async ({ request }) => {
      publicadas(await request.clone().json())
      return undefined
    }),
  )
  return publicadas
}

describe('publicar una convocatoria', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarConvocatoriasMock()
    servidor.use(...handlers)
  })

  it('revisa, confirma, publica y vuelve a la lista con la Constancia', async () => {
    const usuario = userEvent.setup()
    const publicadas = espiarPublicaciones()
    const enrutador = await abrir()
    await diligenciar(usuario)

    await revisar(usuario)

    const hoja = within(await screen.findByRole('dialog', { name: '¿Publicar esta convocatoria?' }))
    expect(hoja.getByText('Sábado 10 de enero')).toBeVisible()
    expect(hoja.getByText('Mediodía · Servicio')).toBeVisible()
    expect(hoja.getByText('11:00 a. m. – 2:00 p. m.')).toBeVisible()
    expect(hoja.getByText('2 voluntarios')).toBeVisible()
    expect(hoja.getByText('Después no se puede cambiar ni cancelar.')).toBeVisible()
    expect(publicadas).not.toHaveBeenCalled()

    await confirmar(usuario)

    expect(await screen.findByText('Convocatoria publicada')).toBeVisible()
    expect(screen.getByText('Sábado 10 de enero al mediodía: 2 cupos.')).toBeVisible()
    expect(publicadas).toHaveBeenCalledExactlyOnceWith({
      fecha: '2099-01-10',
      franjaHoraria: 'MEDIODIA_SERVICIO',
      horaInicio: '11:00',
      horaFin: '14:00',
      cuposTotales: 2,
    })
    expect(await screen.findByRole('region', { name: 'Sábado 10 de enero' })).toBeVisible()
    expect(enrutador.state.location.pathname).toBe('/convocatorias')
  })

  it('volver a revisar no publica y conserva lo escrito', async () => {
    const usuario = userEvent.setup()
    const publicadas = espiarPublicaciones()
    await abrir()
    await diligenciar(usuario)
    await revisar(usuario)

    await usuario.click(await screen.findByRole('button', { name: 'Volver a revisar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByLabelText('Fecha')).toHaveValue('2099-01-10')
    expect(publicadas).not.toHaveBeenCalled()
  })

  it('con datos que faltan no abre la confirmación', async () => {
    const usuario = userEvent.setup()
    await abrir()

    await revisar(usuario)

    expect(await screen.findByText('Elija la fecha del turno.')).toBeVisible()
    expect(screen.getByText('Elija la franja del turno.')).toBeVisible()
    expect(screen.getByText('Elija la hora de inicio.')).toBeVisible()
    expect(screen.getByText('Elija la hora de fin.')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('no acepta una fecha pasada ni terminar antes de empezar', async () => {
    const usuario = userEvent.setup()
    await abrir()
    await diligenciar(usuario, '2020-01-10')
    elegir('Hora de fin', '10:00')

    await revisar(usuario)

    expect(await screen.findByText('Elija hoy o una fecha posterior.')).toBeVisible()
    expect(screen.getByText('Debe ser después del inicio.')).toBeVisible()
  })

  it('al cambiar la hora de inicio vuelve a revisar la de fin', async () => {
    const usuario = userEvent.setup()
    await abrir()
    await diligenciar(usuario)
    elegir('Hora de fin', '10:00')
    await revisar(usuario)
    expect(await screen.findByText('Debe ser después del inicio.')).toBeVisible()

    elegir('Hora de inicio', '08:00')

    await vi.waitFor(() =>
      expect(screen.queryByText('Debe ser después del inicio.')).not.toBeInTheDocument(),
    )
  })

  it('los cupos no bajan de uno', async () => {
    await abrir()

    expect(screen.getByRole('button', { name: 'Quitar uno' })).toBeDisabled()
  })

  it('si ya hay una para esa fecha y franja lo dice, y el aviso se va al cambiarla', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.post(RUTA_API, () => HttpResponse.json({ statusCode: 409 }, { status: 409 })))
    await abrir()
    await diligenciar(usuario)
    await revisar(usuario)
    await confirmar(usuario)

    expect(await screen.findByText('Ya hay una convocatoria para ese turno')).toBeVisible()
    expect(screen.getByText(/El sábado 10 de enero al mediodía ya está publicado/)).toBeVisible()

    await usuario.click(screen.getByRole('radio', { name: 'Tarde · Cierre y lavado' }))
    expect(screen.queryByText('Ya hay una convocatoria para ese turno')).not.toBeInTheDocument()
  })

  it('si el servidor falla conserva lo escrito y permite reintentar', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.post(RUTA_API, () => HttpResponse.error(), { once: true }))
    await abrir()
    await diligenciar(usuario)
    await revisar(usuario)
    await confirmar(usuario)

    expect(await screen.findByText('No se publicó la convocatoria')).toBeVisible()
    expect(screen.getByLabelText('Fecha')).toHaveValue('2099-01-10')

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Convocatoria publicada')).toBeVisible()
  })

  it('al editar se retira el aviso de fallo', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.post(RUTA_API, () => HttpResponse.error(), { once: true }))
    await abrir()
    await diligenciar(usuario)
    await revisar(usuario)
    await confirmar(usuario)
    await screen.findByText('No se publicó la convocatoria')

    await usuario.click(screen.getByRole('button', { name: 'Agregar uno' }))

    expect(screen.queryByText('No se publicó la convocatoria')).not.toBeInTheDocument()
  })

  it('un rechazo del servidor no ofrece reintentar', async () => {
    const usuario = userEvent.setup()
    servidor.use(
      http.post(RUTA_API, () => HttpResponse.json({ message: ['bad'] }, { status: 400 })),
    )
    await abrir()
    await diligenciar(usuario)
    await revisar(usuario)
    await confirmar(usuario)

    expect(await screen.findByText(/El servidor no aceptó los datos/)).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })
})
