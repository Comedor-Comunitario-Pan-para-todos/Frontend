import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { reiniciarConvocatoriasMock, vaciarConvocatoriasMock } from '@/mocks/convocatorias.ts'
import { handlers } from '@/mocks/handlers.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'
const API_DISPONIBILIDAD = '*/api/voluntariado/disponibilidad'
const API_CANCELAR = `${API_DISPONIBILIDAD}/:id/cancelar`
const MOTIVO = 'Me cambiaron el turno en el trabajo.'

type Usuario = ReturnType<typeof userEvent.setup>

function abrir(ruta = '/convocatorias') {
  iniciarSesionDePrueba(VOLUNTARIO)
  return renderizarApp(ruta)
}

/** Las tarjetas que muestran ese texto, en orden. */
async function tarjeta(texto: RegExp) {
  const tarjetas = await screen.findAllByRole('article')
  const encontrada = tarjetas.find((una) => texto.test(una.textContent ?? ''))
  if (!encontrada) throw new Error(`No hay una tarjeta con ${texto}`)
  return within(encontrada)
}

async function verMisTurnos(usuario: Usuario) {
  await usuario.click(await screen.findByRole('radio', { name: /^Mis turnos/ }))
}

async function abrirCancelacion(usuario: Usuario) {
  const confirmada = await tarjeta(/Cancelar mi turno/)
  await usuario.click(confirmada.getByRole('button', { name: /^Cancelar mi turno/ }))
  return within(await screen.findByRole('dialog', { name: 'Cancelar mi turno' }))
}

describe('convocatorias del voluntario', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarConvocatoriasMock()
    servidor.use(...handlers)
  })

  it('se entra desde el menú ☰', async () => {
    const usuario = userEvent.setup()
    abrir('/')

    await usuario.click(await screen.findByRole('button', { name: 'Abrir menú' }))
    const panel = within(screen.getByRole('dialog', { name: 'Más opciones' }))
    expect(panel.getByText('Confirmar turnos y ver los suyos')).toBeVisible()
    expect(panel.getByRole('button', { name: 'Cerrar sesión' })).toBeVisible()
    await usuario.click(panel.getByRole('link', { name: /Convocatorias/ }))

    expect(await screen.findByRole('heading', { name: 'Convocatorias', level: 1 })).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Publicar convocatoria' })).not.toBeInTheDocument()
  })

  it('distingue los turnos confirmados, con cupo y sin cupo', async () => {
    abrir()

    const confirmada = await tarjeta(/Confirmado(?!s)/)
    expect(confirmada.getByRole('button', { name: /^Cancelar mi turno/ })).toBeVisible()
    const conCupo = await tarjeta(/Quedan 2 de 6 cupos/)
    expect(conCupo.getByRole('button', { name: /^Confirmar mi turno/ })).toBeVisible()
    const llena = await tarjeta(/3 de 3 cupos confirmados/)
    expect(llena.getByText('Sin cupo')).toBeVisible()
    expect(llena.queryByRole('button')).not.toBeInTheDocument()
  })

  it('confirma con un toque y la tarjeta queda confirmada', async () => {
    const usuario = userEvent.setup()
    const confirmados = vi.fn()
    servidor.use(
      http.post(API_DISPONIBILIDAD, async ({ request }) => {
        confirmados(await request.clone().json())
        return undefined
      }),
    )
    abrir()
    const conCupo = await tarjeta(/Quedan 2 de 6 cupos/)

    await usuario.click(conCupo.getByRole('button', { name: /^Confirmar mi turno/ }))

    expect(await screen.findByText('Turno confirmado')).toBeVisible()
    expect(screen.getByText(/Llegue a las 8:00 a. m./)).toBeVisible()
    expect(confirmados).toHaveBeenCalledOnce()
    expect(await screen.findByRole('radio', { name: 'Mis turnos (2)' })).toBeInTheDocument()
    expect(await tarjeta(/5 de 6 cupos confirmados/)).toBeDefined()
  })

  it('puede confirmar varios turnos', async () => {
    const usuario = userEvent.setup()
    abrir()
    const primera = await tarjeta(/Quedan 2 de 6 cupos/)
    await usuario.click(primera.getByRole('button', { name: /^Confirmar/ }))
    await screen.findByRole('radio', { name: 'Mis turnos (2)' })

    const segunda = await tarjeta(/Quedan 5 de 5 cupos/)
    await usuario.click(segunda.getByRole('button', { name: /^Confirmar/ }))

    expect(await screen.findByRole('radio', { name: 'Mis turnos (3)' })).toBeInTheDocument()
  })

  it('si otra persona toma el último cupo lo avisa y ya no deja confirmar', async () => {
    const usuario = userEvent.setup()
    abrir()
    const disputada = await tarjeta(/Queda 1 de 2 cupos/)

    await usuario.click(disputada.getByRole('button', { name: /^Confirmar/ }))

    expect(await screen.findByText('Ya no hay cupo')).toBeVisible()
    const llena = await tarjeta(/2 de 2 cupos confirmados/)
    expect(llena.queryByRole('button')).not.toBeInTheDocument()
    expect(screen.queryByText('No se confirmó su turno')).not.toBeInTheDocument()
  })

  it('si falla la conexión el turno no queda confirmado y se puede reintentar', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.post(API_DISPONIBILIDAD, () => HttpResponse.error(), { once: true }))
    abrir()
    const conCupo = await tarjeta(/Quedan 2 de 6 cupos/)
    await usuario.click(conCupo.getByRole('button', { name: /^Confirmar/ }))
    expect(await screen.findByText('No se confirmó su turno')).toBeVisible()

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Turno confirmado')).toBeVisible()
  })

  it('«Mis turnos» solo muestra los confirmados', async () => {
    const usuario = userEvent.setup()
    abrir()
    await verMisTurnos(usuario)

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('button', { name: /^Cancelar mi turno/ })).toBeVisible()
  })

  it('cancela diciendo el motivo y el cupo queda libre', async () => {
    const usuario = userEvent.setup()
    const cancelados = vi.fn()
    servidor.use(
      http.patch(API_CANCELAR, async ({ request }) => {
        cancelados(await request.clone().json())
        return undefined
      }),
    )
    abrir()
    const hoja = await abrirCancelacion(usuario)
    await usuario.type(hoja.getByRole('textbox', { name: '¿Por qué no puede ir?' }), MOTIVO)

    await usuario.click(hoja.getByRole('button', { name: 'Sí, cancelar mi turno' }))

    expect(await screen.findByText('Turno cancelado')).toBeVisible()
    expect(cancelados).toHaveBeenCalledExactlyOnceWith({ motivo: MOTIVO })
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByRole('radio', { name: 'Mis turnos (0)' })).toBeInTheDocument()
    expect(await tarjeta(/Quedan 3 de 4 cupos/)).toBeDefined()
  })

  it('sin motivo no cancela', async () => {
    const usuario = userEvent.setup()
    const cancelados = vi.fn()
    servidor.use(http.patch(API_CANCELAR, () => cancelados()))
    abrir()
    const hoja = await abrirCancelacion(usuario)
    await usuario.type(hoja.getByRole('textbox'), '   ')

    await usuario.click(hoja.getByRole('button', { name: 'Sí, cancelar mi turno' }))

    expect(await hoja.findByText('Escriba el motivo.')).toBeVisible()
    expect(cancelados).not.toHaveBeenCalled()
  })

  it('conservar el turno cierra la ventana sin cancelar', async () => {
    const usuario = userEvent.setup()
    abrir()
    const hoja = await abrirCancelacion(usuario)

    await usuario.click(hoja.getByRole('button', { name: 'Conservar mi turno' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Mis turnos (1)' })).toBeInTheDocument()
  })

  it('si falla al cancelar el turno sigue confirmado y se puede reintentar', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.patch(API_CANCELAR, () => HttpResponse.error(), { once: true }))
    abrir()
    const hoja = await abrirCancelacion(usuario)
    await usuario.type(hoja.getByRole('textbox'), MOTIVO)
    await usuario.click(hoja.getByRole('button', { name: 'Sí, cancelar mi turno' }))

    expect(await screen.findByText('No se canceló su turno')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Turno cancelado')).toBeVisible()
  })

  it('si el servidor no acepta la cancelación lo dice en la ventana, sin reintentar', async () => {
    const usuario = userEvent.setup()
    servidor.use(
      http.patch(API_CANCELAR, () => HttpResponse.json({ message: 'no' }, { status: 400 })),
    )
    abrir()
    const hoja = await abrirCancelacion(usuario)
    await usuario.type(hoja.getByRole('textbox'), MOTIVO)
    await usuario.click(hoja.getByRole('button', { name: 'Sí, cancelar mi turno' }))

    expect(await hoja.findByText('No se canceló su turno')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })

  it('al salir de la pantalla se retira el aviso de fallo', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.post(API_DISPONIBILIDAD, () => HttpResponse.error(), { once: true }))
    const enrutador = abrir()
    const conCupo = await tarjeta(/Quedan 2 de 6 cupos/)
    await usuario.click(conCupo.getByRole('button', { name: /^Confirmar/ }))
    await screen.findByText('No se confirmó su turno')

    await enrutador.navigate('/')

    await waitFor(() =>
      expect(screen.queryByText('No se confirmó su turno')).not.toBeInTheDocument(),
    )
  })

  it('sin convocatorias ni turnos lo explica en cada vista', async () => {
    const usuario = userEvent.setup()
    vaciarConvocatoriasMock()
    abrir()
    expect(await screen.findByText('No hay convocatorias por ahora')).toBeVisible()

    await verMisTurnos(usuario)
    expect(screen.getByText('Todavía no ha confirmado turnos')).toBeVisible()

    await usuario.click(screen.getByRole('button', { name: 'Ver convocatorias' }))
    expect(screen.getByText('No hay convocatorias por ahora')).toBeVisible()
  })

  it('si no carga se puede reintentar', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.get(API_DISPONIBILIDAD, () => HttpResponse.error(), { once: true }))
    abrir()
    expect(await screen.findByText('No se pudieron cargar las convocatorias')).toBeVisible()

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findAllByRole('article')).not.toHaveLength(0)
  })
})
