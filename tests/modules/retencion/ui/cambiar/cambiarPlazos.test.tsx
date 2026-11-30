import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarRetencionMock, vaciarRetencionMock } from '@/mocks/retencion.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const COORDINADORA = 'mock-token.mock-1'
const VOLUNTARIO = 'mock-token.mock-3'
const RUTA = '/reportes/retencion/cambiar'

function abrir(token = COORDINADORA) {
  iniciarSesionDePrueba(token)
  return renderizarApp(RUTA)
}

async function campo(nombre: 'Datos básicos' | 'Datos sensibles') {
  return within(await screen.findByRole('region', { name: nombre }))
}

async function escribir(
  usuario: ReturnType<typeof userEvent.setup>,
  nombre: 'Datos básicos' | 'Datos sensibles',
  cantidad: string,
  unidad?: 'Días' | 'Meses' | 'Años',
) {
  const plazo = await campo(nombre)
  const entrada = plazo.getByRole('textbox', { name: 'Guardar durante' })
  await usuario.clear(entrada)
  if (cantidad !== '') await usuario.type(entrada, cantidad)
  if (unidad) await usuario.click(plazo.getByRole('radio', { name: unidad }))
}

/** Espía los `PUT` sin responderlos: los sigue atendiendo el mock. */
function espiarGuardados() {
  const guardados = vi.fn()
  servidor.use(
    http.put('*/api/retencion', async ({ request }) => {
      guardados(await request.clone().json())
      return undefined
    }),
  )
  return guardados
}

async function revisar(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.click(screen.getByRole('button', { name: /^Revisar/ }))
}

function dialogo(titulo = 'Confirmar cambio') {
  return screen.findByRole('dialog', { name: titulo })
}

describe('cambiar los plazos de retención', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarRetencionMock()
    servidor.use(...handlers)
  })

  it('se entra desde la retención y empieza con los plazos vigentes', async () => {
    const usuario = userEvent.setup()
    iniciarSesionDePrueba(COORDINADORA)
    renderizarApp('/reportes/retencion')

    await usuario.click(await screen.findByRole('link', { name: 'Cambiar plazos' }))

    expect(await screen.findByRole('heading', { name: 'Cambiar plazos', level: 1 })).toBeVisible()
    const basicos = await campo('Datos básicos')
    expect(basicos.getByRole('textbox')).toHaveValue('2')
    expect(basicos.getByRole('radio', { name: 'Años' })).toBeChecked()
    expect(basicos.getByText('Vigente: 2 años')).toBeVisible()
  })

  it('un rol sin permiso no puede abrirla', async () => {
    abrir(VOLUNTARIO)

    expect(await screen.findByText('403')).toBeVisible()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
  })

  it('compara, confirma, guarda y vuelve con la Constancia', async () => {
    const usuario = userEvent.setup()
    const guardados = espiarGuardados()
    abrir()
    await escribir(usuario, 'Datos básicos', '3')

    await revisar(usuario)

    const hoja = within(await dialogo())
    expect(hoja.getByText('Datos básicos').parentElement).toHaveTextContent(
      'Antes: 2 años→Ahora: 3 años',
    )
    expect(hoja.getByText('Datos sensibles').parentElement).toHaveTextContent('1 añoSin cambios')
    expect(hoja.getByText(/Este cambio no borra datos en este momento/)).toBeVisible()
    expect(hoja.queryByLabelText(/contraseña/i)).not.toBeInTheDocument()
    expect(guardados).not.toHaveBeenCalled()

    await usuario.click(hoja.getByRole('button', { name: 'Guardar plazos' }))

    expect(await screen.findByText('Plazos guardados')).toBeVisible()
    expect(guardados).toHaveBeenCalledExactlyOnceWith({ diasBasicos: 1095, diasSensibles: 365 })
    const vigentes = within(await screen.findByRole('region', { name: 'Plazos vigentes' }))
    expect(vigentes.getByText('3 años')).toBeVisible()
    expect(screen.getByText(/Los plazos cambiaron después de esta revisión/)).toBeVisible()
  })

  it('cancelar la confirmación no guarda y conserva lo escrito', async () => {
    const usuario = userEvent.setup()
    const guardados = espiarGuardados()
    abrir()
    await escribir(usuario, 'Datos básicos', '3')
    await revisar(usuario)

    await usuario.click(within(await dialogo()).getByRole('button', { name: 'Cancelar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect((await campo('Datos básicos')).getByRole('textbox')).toHaveValue('3')
    expect(guardados).not.toHaveBeenCalled()
  })

  it('no deja revisar plazos con errores y no abre la confirmación', async () => {
    const usuario = userEvent.setup()
    abrir()
    await escribir(usuario, 'Datos básicos', '0')
    await escribir(usuario, 'Datos sensibles', '120')

    await revisar(usuario)

    const basicos = await campo('Datos básicos')
    expect(basicos.getByRole('textbox')).toHaveAccessibleDescription(
      'Escriba un número entero mayor que cero.',
    )
    expect((await campo('Datos sensibles')).getByRole('textbox')).toHaveAccessibleDescription(
      'El plazo no puede pasar de 100 años.',
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(basicos.getByRole('textbox')).toHaveFocus()
  })

  it('al cambiar la unidad vuelve a revisar el máximo', async () => {
    const usuario = userEvent.setup()
    abrir()
    await escribir(usuario, 'Datos básicos', '120', 'Meses')
    const basicos = await campo('Datos básicos')
    expect(basicos.queryByText(/no puede pasar/)).not.toBeInTheDocument()

    await usuario.click(basicos.getByRole('radio', { name: 'Años' }))
    expect(await basicos.findByText('El plazo no puede pasar de 100 años.')).toBeVisible()

    await usuario.click(basicos.getByRole('radio', { name: 'Días' }))
    await waitFor(() => expect(basicos.queryByText(/no puede pasar/)).not.toBeInTheDocument())
  })

  it('avisa si los sensibles duran más que los básicos, pero deja continuar', async () => {
    const usuario = userEvent.setup()
    abrir()
    await escribir(usuario, 'Datos básicos', '1')
    await escribir(usuario, 'Datos sensibles', '18', 'Meses')

    expect(await screen.findByText('Revise los plazos')).toBeVisible()
    await revisar(usuario)

    expect(await dialogo()).toBeVisible()
  })

  it('si los plazos son los mismos avisa y no abre la confirmación', async () => {
    const usuario = userEvent.setup()
    abrir()
    await campo('Datos básicos')

    await revisar(usuario)

    expect(await screen.findByText('No hay cambios por guardar')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await escribir(usuario, 'Datos básicos', '3')
    expect(screen.queryByText('No hay cambios por guardar')).not.toBeInTheDocument()
  })

  it('define los plazos por primera vez', async () => {
    const usuario = userEvent.setup()
    const guardados = espiarGuardados()
    vaciarRetencionMock()
    abrir()
    expect(await screen.findByRole('heading', { name: 'Definir plazos', level: 1 })).toBeVisible()
    expect(screen.queryByText(/^Vigente:/)).not.toBeInTheDocument()
    await escribir(usuario, 'Datos básicos', '2')
    await escribir(usuario, 'Datos sensibles', '1')
    await revisar(usuario)

    const hoja = within(await dialogo('Confirmar plazos'))
    expect(hoja.queryByText('Sin cambios')).not.toBeInTheDocument()
    await usuario.click(hoja.getByRole('button', { name: 'Guardar plazos' }))

    expect(await screen.findByText('Plazos guardados')).toBeVisible()
    expect(guardados).toHaveBeenCalledExactlyOnceWith({ diasBasicos: 730, diasSensibles: 365 })
    expect(await screen.findByText('Todavía no se ha hecho ninguna')).toBeVisible()
  })

  describe('si el guardado falla', () => {
    // 30 meses: el mock falla la primera vez.
    async function fallarAlGuardar(usuario: ReturnType<typeof userEvent.setup>) {
      await escribir(usuario, 'Datos básicos', '30', 'Meses')
      await revisar(usuario)
      await usuario.click(within(await dialogo()).getByRole('button', { name: 'Guardar plazos' }))
      expect(await screen.findByText('No se guardó el cambio')).toBeVisible()
    }

    it('conserva lo escrito y «Reintentar» guarda sin volver a confirmar', async () => {
      const usuario = userEvent.setup()
      abrir()
      await fallarAlGuardar(usuario)
      expect(screen.getByText(/^Los plazos siguen como estaban\./)).toBeVisible()
      expect((await campo('Datos básicos')).getByRole('textbox')).toHaveValue('30')

      await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

      expect(await screen.findByText('Plazos guardados')).toBeVisible()
      expect(
        within(await screen.findByRole('region', { name: 'Plazos vigentes' })).getByText(
          '30 meses',
        ),
      ).toBeVisible()
    })

    it('al editar se retira el aviso: ya no se puede reintentar lo anterior', async () => {
      const usuario = userEvent.setup()
      abrir()
      await fallarAlGuardar(usuario)

      await escribir(usuario, 'Datos básicos', '4')

      expect(screen.queryByText('No se guardó el cambio')).not.toBeInTheDocument()
    })

    it('al salir de la pantalla se retira el aviso', async () => {
      const usuario = userEvent.setup()
      abrir()
      await fallarAlGuardar(usuario)

      await usuario.click(screen.getByRole('link', { name: 'Volver a Retención de datos' }))

      expect(await screen.findByRole('region', { name: 'Plazos vigentes' })).toBeVisible()
      await waitFor(() =>
        expect(screen.queryByText('No se guardó el cambio')).not.toBeInTheDocument(),
      )
    })
  })

  describe('si el servidor rechaza los datos', () => {
    async function rechazarAlGuardar(usuario: ReturnType<typeof userEvent.setup>) {
      servidor.use(
        http.put('*/api/retencion', () =>
          HttpResponse.json(
            { statusCode: 400, message: ['password must be a string'], error: 'Bad Request' },
            { status: 400 },
          ),
        ),
      )
      abrir()
      await escribir(usuario, 'Datos básicos', '3')
      await revisar(usuario)
      await usuario.click(within(await dialogo()).getByRole('button', { name: 'Guardar plazos' }))
      return screen.findByRole('alert')
    }

    it('avisa en la pantalla, sin el mensaje técnico ni «Reintentar»', async () => {
      const usuario = userEvent.setup()

      const alerta = await rechazarAlGuardar(usuario)

      expect(alerta).toHaveTextContent('No se guardó el cambio')
      expect(alerta).toHaveTextContent('Los plazos siguen como estaban.')
      expect(screen.queryByText(/password/)).not.toBeInTheDocument()
      expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
      expect((await campo('Datos básicos')).getByRole('textbox')).toHaveValue('3')
    })

    it('al editar se retira el aviso', async () => {
      const usuario = userEvent.setup()
      await rechazarAlGuardar(usuario)

      await escribir(usuario, 'Datos básicos', '4')

      expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    })
  })

  it('si no cargan los plazos vigentes no muestra el formulario y permite reintentar', async () => {
    const usuario = userEvent.setup()
    let caido = true
    servidor.use(
      http.get('*/api/retencion', () =>
        caido ? new HttpResponse(null, { status: 500 }) : undefined,
      ),
    )
    abrir()

    expect(await screen.findByText('No se pudo cargar la retención de datos')).toBeVisible()
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument()
    caido = false
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await campo('Datos básicos')).toBeDefined()
  })
})
