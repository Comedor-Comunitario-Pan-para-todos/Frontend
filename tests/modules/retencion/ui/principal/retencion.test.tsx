import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarRetencionMock, vaciarRetencionMock } from '@/mocks/retencion.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const COORDINADORA = 'mock-token.mock-1'
const PRESIDENTE = 'mock-token.mock-2'
const VOLUNTARIO = 'mock-token.mock-3'
const DONANTE = 'mock-token.mock-4'

const PLAZOS = { diasBasicos: 730, diasSensibles: 365 }

function abrir(ruta = '/reportes/retencion', token = COORDINADORA) {
  iniciarSesionDePrueba(token)
  return renderizarApp(ruta)
}

function responder(cuerpo: object) {
  servidor.use(http.get('*/api/retencion', () => HttpResponse.json(cuerpo)))
}

function politicaDto(actualizadaEn: string) {
  return { ...PLAZOS, actualizadaEn, actualizadaPorId: 'u-1' }
}

function revisionDto(registradoEn: string, basicosPendientes: number, sensiblesPendientes: number) {
  return {
    id: `revision-${registradoEn}`,
    evento: 'VERIFICACION',
    operadorId: null,
    registradoEn,
    anterior: null,
    vigente: PLAZOS,
    basicosPendientes,
    sensiblesPendientes,
  }
}

async function seccion(nombre: string) {
  return within(await screen.findByRole('region', { name: nombre }))
}

describe('retención de datos', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarRetencionMock()
    servidor.use(...handlers)
  })

  it('la Coordinadora entra desde Reportes y puede volver', async () => {
    const usuario = userEvent.setup()
    abrir('/reportes')

    await usuario.click(await screen.findByRole('link', { name: /Retención de datos/ }))
    expect(
      await screen.findByRole('heading', { name: 'Retención de datos', level: 1 }),
    ).toBeVisible()

    await usuario.click(screen.getByRole('link', { name: 'Volver a Reportes' }))
    expect(await screen.findByRole('heading', { name: 'Reportes', level: 1 })).toBeVisible()
  })

  it.each([
    ['el Presidente', PRESIDENTE],
    ['el Voluntario', VOLUNTARIO],
    ['el Donante', DONANTE],
  ])('%s no puede abrirla', async (_rol, token) => {
    abrir('/reportes/retencion', token)

    expect(await screen.findByText('403')).toBeVisible()
    expect(screen.queryByRole('heading', { name: 'Retención de datos' })).not.toBeInTheDocument()
  })

  it('muestra los plazos vigentes y quién los cambió', async () => {
    abrir()

    const plazos = await seccion('Plazos vigentes')

    expect(plazos.getByText('2 años')).toBeVisible()
    expect(plazos.getByText('1 año')).toBeVisible()
    expect(plazos.getByText(/^Último cambio: .* · Coordinación de Prueba$/)).toBeVisible()
  })

  it('si el servidor no manda el nombre, dice el cargo', async () => {
    responder({ politica: politicaDto('2026-11-14T14:20:00.000Z'), historial: [] })
    abrir()

    const plazos = await seccion('Plazos vigentes')

    expect(plazos.getByText(/^Último cambio: 14\/11\/2026.* · Coordinadora$/)).toBeVisible()
  })

  it('muestra cuántas personas quedaron en verificación y aclara que no se borra nada', async () => {
    abrir()

    const revision = await seccion('Última revisión')

    expect(revision.getByText('personas con datos básicos en verificación')).toBeVisible()
    expect(revision.getByText('6')).toBeVisible()
    expect(revision.getByText('11')).toBeVisible()
    expect(revision.getByText(/Esta revisión no los borra/)).toBeVisible()
  })

  it('una sola persona se dice en singular', async () => {
    responder({
      politica: politicaDto('2026-11-14T14:20:00.000Z'),
      historial: [revisionDto('2026-11-28T07:00:00.000Z', 1, 0)],
    })
    abrir()

    const revision = await seccion('Última revisión')

    expect(revision.getByText('persona con datos básicos en verificación')).toBeVisible()
    expect(revision.getByText('personas con datos sensibles en verificación')).toBeVisible()
  })

  it('oculta los conteos si los plazos cambiaron después de la revisión', async () => {
    responder({
      politica: politicaDto('2026-11-28T15:15:00.000Z'),
      historial: [revisionDto('2026-11-28T07:00:00.000Z', 6, 11)],
    })
    abrir()

    const revision = await seccion('Última revisión')

    expect(revision.getByText(/Los plazos cambiaron después de esta revisión/)).toBeVisible()
    expect(revision.queryByText('11')).not.toBeInTheDocument()
  })

  it('avisa si todavía no se ha hecho ninguna revisión', async () => {
    responder({ politica: politicaDto('2026-11-28T15:15:00.000Z'), historial: [] })
    abrir()

    const revision = await seccion('Última revisión')

    expect(revision.getByText('Todavía no se ha hecho ninguna')).toBeVisible()
    expect(
      (await seccion('Historial')).getByText('Todavía no hay nada en el historial.'),
    ).toBeVisible()
  })

  describe('historial', () => {
    it('muestra los últimos eventos y trae más al pedirlos', async () => {
      const usuario = userEvent.setup()
      abrir()
      const historial = await seccion('Historial')
      expect(historial.getAllByRole('listitem')).toHaveLength(5)

      await usuario.click(historial.getByRole('button', { name: 'Ver más' }))

      // 12 revisiones y 2 cambios: ya no queda nada por mostrar.
      expect(historial.getAllByRole('listitem')).toHaveLength(14)
      expect(historial.queryByRole('button', { name: 'Ver más' })).not.toBeInTheDocument()
    })

    it('el filtro deja ver solo los cambios, con el plazo de antes y el de ahora', async () => {
      const usuario = userEvent.setup()
      abrir()
      const historial = await seccion('Historial')

      await usuario.click(historial.getByRole('radio', { name: 'Cambios' }))

      const [ultimo, primero, ...otros] = historial.getAllByRole('listitem')
      expect(otros).toHaveLength(0)
      expect(ultimo).toHaveTextContent('Cambio de plazos')
      expect(ultimo).toHaveTextContent('Coordinación de Prueba')
      expect(ultimo).toHaveTextContent('Básicos: de 3 años → a 2 años')
      expect(ultimo).toHaveTextContent('Sensibles: 1 año (sin cambios)')
      expect(primero).toHaveTextContent('Se definieron los plazos')
      expect(primero).toHaveTextContent('Básicos: 3 años')
    })

    it('el filtro deja ver solo las revisiones', async () => {
      const usuario = userEvent.setup()
      abrir()
      const historial = await seccion('Historial')

      await usuario.click(historial.getByRole('radio', { name: 'Revisiones' }))

      const filas = historial.getAllByRole('listitem')
      expect(filas).toHaveLength(5)
      for (const fila of filas) expect(fila).toHaveTextContent('Automática')
    })

    it('al cambiar de filtro vuelve a mostrar los primeros', async () => {
      const usuario = userEvent.setup()
      abrir()
      const historial = await seccion('Historial')
      await usuario.click(historial.getByRole('button', { name: 'Ver más' }))

      await usuario.click(historial.getByRole('radio', { name: 'Revisiones' }))

      expect(historial.getAllByRole('listitem')).toHaveLength(5)
    })

    it('dice cuando no hay nada de lo que se filtró', async () => {
      const usuario = userEvent.setup()
      responder({
        politica: politicaDto('2026-11-14T14:20:00.000Z'),
        historial: [revisionDto('2026-11-28T07:00:00.000Z', 6, 11)],
      })
      abrir()
      const historial = await seccion('Historial')

      await usuario.click(historial.getByRole('radio', { name: 'Cambios' }))

      expect(historial.getByText('Todavía no hay cambios de plazos.')).toBeVisible()
    })
  })

  it('antes de definir los plazos explica para qué sirven', async () => {
    vaciarRetencionMock()
    abrir()

    expect(await screen.findByText('Todavía no hay plazos definidos')).toBeVisible()
    expect(screen.getByText('Por qué definirlos')).toBeVisible()
    expect(screen.getByRole('link', { name: 'Definir plazos' })).toHaveAttribute(
      'href',
      '/reportes/retencion/cambiar',
    )
    expect(screen.queryByRole('region', { name: 'Historial' })).not.toBeInTheDocument()
  })

  it('si no carga, avisa y permite reintentar', async () => {
    const usuario = userEvent.setup()
    let caido = true
    servidor.use(
      http.get('*/api/retencion', () =>
        caido ? new HttpResponse(null, { status: 500 }) : undefined,
      ),
    )
    abrir()

    expect(await screen.findByText('No se pudo cargar la retención de datos')).toBeVisible()
    caido = false
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByRole('region', { name: 'Plazos vigentes' })).toBeVisible()
  })
})
