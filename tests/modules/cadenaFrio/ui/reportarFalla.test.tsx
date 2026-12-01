import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarCadenaFrioMock } from '@/mocks/cadenaFrio.ts'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarInventarioMock } from '@/mocks/inventario.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../app/renderizarApp.tsx'
import { servidor } from '../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'
const PRESIDENTE = 'mock-token.mock-2'

function equipos() {
  return screen.getByRole('region', { name: 'Equipos de frío' })
}

async function abrirReporte(equipo = 'Nevera de la cocina') {
  iniciarSesionDePrueba(VOLUNTARIO)
  renderizarApp('/inventario/frio')
  const region = await screen.findByRole('region', { name: 'Equipos de frío' })
  await userEvent.click(await within(region).findByRole('button', { name: new RegExp(equipo) }))
  return screen.getByRole('dialog', { name: 'Reportar falla de frío' })
}

async function escribir(hoja: HTMLElement, etiqueta: string, texto: string) {
  const campo = within(hoja).getByLabelText(etiqueta)
  await userEvent.clear(campo)
  await userEvent.type(campo, texto, { delay: null })
}

async function llenar(hoja: HTMLElement) {
  await escribir(hoja, 'Temperatura que marca', '12,5')
  await escribir(hoja, 'Horas', '1')
  await escribir(hoja, 'Minutos', '30')
  await escribir(hoja, '¿Qué hizo para proteger los alimentos?', 'Pasé todo al congelador.')
}

function enviar(hoja: HTMLElement) {
  return userEvent.click(within(hoja).getByRole('button', { name: 'Enviar reporte' }))
}

function cuerpoEnviado() {
  const recibido: { cuerpo?: unknown } = {}
  servidor.events.on('request:start', async ({ request }) => {
    if (request.method === 'POST' && request.url.endsWith('/incidentes-cadena-frio')) {
      recibido.cuerpo = await request.clone().json()
    }
  })
  return recibido
}

describe('reportar una falla de frío', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarInventarioMock()
    reiniciarCadenaFrioMock()
    servidor.events.removeAllListeners()
    servidor.use(...handlers)
  })

  it('el voluntario entra desde el inventario y ve los equipos', async () => {
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/inventario')

    await userEvent.click(await screen.findByRole('link', { name: 'Reportar falla de frío' }))

    expect(await screen.findByRole('heading', { name: 'Fallas de frío' })).toBeInTheDocument()
    const tarjetas = await within(equipos()).findAllByRole('listitem')
    expect(tarjetas.map((tarjeta) => tarjeta.textContent)).toEqual([
      'Reportar falla en Congelador horizontalCongelador',
      'Reportar falla en Nevera de bebidasNevera',
      'Reportar falla en Nevera de la cocinaNevera',
      'Nevera vieja de la bodegaNevera fuera de servicio',
    ])
    expect(within(tarjetas[3] as HTMLElement).queryByRole('button')).not.toBeInTheDocument()
  })

  it('la coordinadora también entra desde el inventario y reporta', async () => {
    iniciarSesionDePrueba()
    renderizarApp('/inventario')
    await userEvent.click(await screen.findByRole('link', { name: 'Reportar falla de frío' }))
    const region = await screen.findByRole('region', { name: 'Equipos de frío' })
    await userEvent.click(await within(region).findByRole('button', { name: /Nevera de bebidas/ }))
    const hoja = screen.getByRole('dialog', { name: 'Reportar falla de frío' })
    await llenar(hoja)

    await enviar(hoja)

    expect(await screen.findByText('Falla reportada')).toBeInTheDocument()
  })

  it('el presidente de la JAC que abre la dirección ve que no tiene acceso', async () => {
    iniciarSesionDePrueba(PRESIDENTE)
    renderizarApp('/inventario/frio')

    expect(
      await screen.findByText('Esta sección no está habilitada para su perfil'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Fallas de frío' })).not.toBeInTheDocument()
  })

  it('reporta la falla con los insumos y lo confirma', async () => {
    const recibido = cuerpoEnviado()
    const hoja = await abrirReporte()
    expect(within(hoja).getByText('Nevera de la cocina')).toBeInTheDocument()
    await llenar(hoja)
    await userEvent.type(within(hoja).getByLabelText('Insumo afectado'), 'lech', { delay: null })
    await userEvent.click(await within(hoja).findByRole('button', { name: 'Agregar Leche entera' }))
    await userEvent.type(within(hoja).getByLabelText('Insumo afectado'), 'Yogur{Enter}', {
      delay: null,
    })
    await userEvent.type(within(hoja).getByLabelText('Insumo afectado'), 'Queso', { delay: null })

    await enviar(hoja)

    expect(await screen.findByText('Falla reportada')).toBeInTheDocument()
    expect(
      screen.getByText('Nevera de la cocina: 12,5 °C desde hace 1 h 30 min. 3 insumos afectados.'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Reportar falla de frío' })).not.toBeInTheDocument()
    expect(recibido.cuerpo).toEqual({
      equipoId: '3b0f6a52-1c4e-4f7a-9d2b-000000000001',
      temperaturaObservada: 12.5,
      minutosTranscurridos: 90,
      insumosAfectados: ['Leche entera', 'Yogur', 'Queso'],
      accionCorrectiva: 'Pasé todo al congelador.',
    })
  })

  it('quita un insumo anotado y no sugiere los que ya están', async () => {
    const hoja = await abrirReporte()
    const campo = within(hoja).getByLabelText('Insumo afectado')
    await userEvent.type(campo, 'leche entera{Enter}', { delay: null })
    await userEvent.type(campo, 'le', { delay: null })

    expect(await within(hoja).findByRole('button', { name: 'Agregar Lentejas' })).toBeVisible()
    expect(
      within(hoja).queryByRole('button', { name: 'Agregar Leche entera' }),
    ).not.toBeInTheDocument()
    await userEvent.click(within(hoja).getByRole('button', { name: 'Quitar leche entera' }))

    expect(within(hoja).queryByRole('list', { name: 'Insumos anotados' })).not.toBeInTheDocument()
    expect(
      await within(hoja).findByRole('button', { name: 'Agregar Leche entera' }),
    ).toBeInTheDocument()
  })

  it('acepta temperaturas bajo cero y cero minutos', async () => {
    const recibido = cuerpoEnviado()
    const hoja = await abrirReporte('Congelador horizontal')
    await escribir(hoja, 'Temperatura que marca', '-5')
    await escribir(hoja, 'Minutos', '0')
    await escribir(hoja, '¿Qué hizo para proteger los alimentos?', 'Nada todavía.')

    await enviar(hoja)

    expect(
      await screen.findByText(
        'Congelador horizontal: -5 °C desde hace 0 min. Sin insumos afectados.',
      ),
    ).toBeVisible()
    expect(recibido.cuerpo).toMatchObject({
      temperaturaObservada: -5,
      minutosTranscurridos: 0,
      insumosAfectados: [],
    })
  })

  it('pide los datos que faltan sin enviar nada', async () => {
    const hoja = await abrirReporte()

    await enviar(hoja)

    expect(
      await within(hoja).findByText('Escriba la temperatura que marca el equipo.'),
    ).toBeInTheDocument()
    expect(
      within(hoja).getByText('Escriba hace cuánto falla. Si acaba de pasar, escriba 0 minutos.'),
    ).toBeInTheDocument()
    expect(
      within(hoja).getByText('Cuente qué hizo para proteger los alimentos.'),
    ).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Temperatura que marca')).toHaveFocus()
    expect(screen.queryByText('Falla reportada')).not.toBeInTheDocument()
  })

  it.each([
    ['12,55', 'Escriba solo números, con un decimal como máximo. Ej.: -5 o 8,5'],
    ['frío', 'Escriba solo números, con un decimal como máximo. Ej.: -5 o 8,5'],
    ['70', 'Escriba una temperatura entre -50 y 60 °C.'],
  ])('no acepta «%s» como temperatura', async (texto, mensaje) => {
    const hoja = await abrirReporte()
    await llenar(hoja)
    await escribir(hoja, 'Temperatura que marca', texto)

    await enviar(hoja)

    expect(await within(hoja).findByText(mensaje)).toBeInTheDocument()
  })

  it.each(['60', '75'])('no acepta %s minutos', async (minutos) => {
    const hoja = await abrirReporte()
    await llenar(hoja)
    await escribir(hoja, 'Minutos', minutos)

    await enviar(hoja)

    expect(await within(hoja).findByText('Escriba de 0 a 59 minutos.')).toBeInTheDocument()
  })

  it('si desactivaron el equipo lo avisa con su propio mensaje', async () => {
    const hoja = await abrirReporte()
    await llenar(hoja)
    servidor.use(
      http.post(
        '*/api/incidentes-cadena-frio',
        () => HttpResponse.json({ statusCode: 404, message: 'Not Found' }, { status: 404 }),
        { once: true },
      ),
    )

    await enviar(hoja)

    expect(await within(hoja).findByText('Este equipo ya no recibe reportes')).toBeInTheDocument()
    expect(within(hoja).queryByText('No se envió el reporte')).not.toBeInTheDocument()
  })

  it('si el servidor falla lo avisa y conserva lo escrito', async () => {
    servidor.use(
      http.post(
        '*/api/incidentes-cadena-frio',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    const hoja = await abrirReporte()
    await llenar(hoja)

    await enviar(hoja)

    expect(await within(hoja).findByText('No se envió el reporte')).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Temperatura que marca')).toHaveValue('12,5')
    expect(within(hoja).getByLabelText('¿Qué hizo para proteger los alimentos?')).toHaveValue(
      'Pasé todo al congelador.',
    )
  })

  it('si no cargan los equipos permite reintentar', async () => {
    servidor.use(
      http.get(
        '*/api/equipos-refrigeracion',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/inventario/frio')

    expect(await screen.findByText('No se pudieron cargar los equipos')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(
      await within(equipos()).findByRole('button', { name: /Nevera de la cocina/ }),
    ).toBeInTheDocument()
  })

  it('cancelar cierra sin enviar nada', async () => {
    const recibido = cuerpoEnviado()
    const hoja = await abrirReporte()
    await llenar(hoja)

    await userEvent.click(within(hoja).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog', { name: 'Reportar falla de frío' })).not.toBeInTheDocument()
    expect(recibido.cuerpo).toBeUndefined()
  })
})
