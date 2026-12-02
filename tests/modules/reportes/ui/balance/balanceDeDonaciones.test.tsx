import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { periodoAnterior, periodoDe } from '@/modules/reportes/domain/periodoDeGestion.ts'
import { nombreDelPeriodo } from '@/modules/reportes/ui/gestion/nombreDelPeriodo.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const COORDINADORA = 'mock-token.mock-1'
const PRESIDENTE = 'mock-token.mock-2'
const VOLUNTARIO = 'mock-token.mock-3'
const DONANTE = 'mock-token.mock-4'
const MES_ACTUAL = periodoDe(fechaDeHoy())
const MES_PASADO = periodoAnterior(MES_ACTUAL)

function balance(periodo: string, cambios: Record<string, unknown> = {}) {
  return {
    periodo,
    alcance: 'GLOBAL',
    totalDonacionesRecibidas: 14,
    pesoTotalRecibidoKg: 865.5,
    totalMovimientosUso: 46,
    totalDescartesRegistrados: 7,
    resumenPorUnidad: [
      { unidadMedida: 'UNIDAD', recibido: 360, usado: 300, descartado: 12 },
      { unidadMedida: 'KG', recibido: 840.5, usado: 1612, descartado: 18.5 },
      { unidadMedida: 'G', recibido: 0, usado: 0, descartado: 0 },
    ],
    ...cambios,
  }
}

function responderPorMes(cambiosDelMes: Record<string, Record<string, unknown>> = {}) {
  servidor.use(
    http.get('*/api/reportes/trazabilidad', ({ request }) => {
      const periodo = new URL(request.url).searchParams.get('periodo') ?? ''
      return HttpResponse.json(balance(periodo, cambiosDelMes[periodo]))
    }),
  )
}

function cifra(titulo: string) {
  const elemento = screen
    .getAllByRole('listitem')
    .find((item) => within(item).queryByText(titulo) !== null)
  if (!elemento) throw new Error(`No está la cifra ${titulo}`)
  return elemento
}

function filasDeLaTabla() {
  const tabla = screen.getByRole('table')
  return within(tabla)
    .getAllByRole('row')
    .map((fila) => [...fila.querySelectorAll('th, td')].map((celda) => celda.textContent))
}

async function abrir(token: string, ruta: string) {
  iniciarSesionDePrueba(token)
  renderizarApp(ruta)
  await screen.findByText(`Balance de ${nombreDelPeriodo(MES_ACTUAL)}`)
}

describe('balance de donaciones', () => {
  beforeEach(() => {
    localStorage.clear()
    servidor.use(...handlers)
  })

  it('la Coordinadora entra desde Reportes y ve las cifras y la tabla del mes', async () => {
    responderPorMes()
    iniciarSesionDePrueba(COORDINADORA)
    renderizarApp('/reportes')

    await userEvent.click(await screen.findByRole('link', { name: /Balance de donaciones/ }))
    await screen.findByText(`Balance de ${nombreDelPeriodo(MES_ACTUAL)}`)

    expect(screen.getByRole('heading', { name: 'Balance de donaciones', level: 1 })).toBeVisible()
    expect(screen.getByLabelText('Mes del balance')).toHaveDisplayValue(
      nombreDelPeriodo(MES_ACTUAL),
    )
    expect(screen.getByText('Solo cifras del comedor (Ley 1581)')).toBeInTheDocument()
    expect(cifra('Donaciones recibidas')).toHaveTextContent('14')
    expect(cifra('Kilos recibidos')).toHaveTextContent('865,5')
    expect(cifra('Usos en cocina')).toHaveTextContent('46')
    expect(cifra('Descartes registrados')).toHaveTextContent('7')
    expect(filasDeLaTabla()).toEqual([
      ['Unidad', 'Recibido', 'Usado', 'Descartado'],
      ['Kilos', '840,5', '1.612', '18,5'],
      ['Unidades', '360', '300', '12'],
    ])
    expect(screen.getByText(/cuenta todo el inventario del mes/)).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: 'Volver a reportes' }))
    expect(await screen.findByRole('heading', { name: 'Reportes', level: 1 })).toBeVisible()
  })

  it('el Presidente de la JAC también tiene la entrada al balance', async () => {
    iniciarSesionDePrueba(PRESIDENTE)
    renderizarApp('/reportes')

    expect(await screen.findByRole('link', { name: /Balance de donaciones/ })).toHaveAttribute(
      'href',
      '/reportes/balance',
    )
  })

  it('al cambiar de mes pide el balance de ese mes', async () => {
    responderPorMes({ [MES_PASADO]: { totalDonacionesRecibidas: 3 } })
    await abrir(COORDINADORA, '/reportes/balance')

    await userEvent.selectOptions(
      screen.getByLabelText('Mes del balance'),
      nombreDelPeriodo(MES_PASADO),
    )

    expect(await screen.findByText(`Balance de ${nombreDelPeriodo(MES_PASADO)}`)).toBeVisible()
    expect(cifra('Donaciones recibidas')).toHaveTextContent('3')
  })

  it('un mes sin movimientos lo dice en vez de mostrar ceros', async () => {
    responderPorMes({
      [MES_ACTUAL]: {
        totalDonacionesRecibidas: 0,
        pesoTotalRecibidoKg: 0,
        totalMovimientosUso: 0,
        totalDescartesRegistrados: 0,
        resumenPorUnidad: [],
      },
    })
    await abrir(COORDINADORA, '/reportes/balance')

    expect(
      screen.getByText(`Sin movimientos en ${nombreDelPeriodo(MES_ACTUAL)}`),
    ).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('si no carga, permite reintentar', async () => {
    let intentos = 0
    servidor.use(
      http.get('*/api/reportes/trazabilidad', ({ request }) => {
        intentos += 1
        if (intentos === 1) {
          return HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 })
        }
        return HttpResponse.json(balance(new URL(request.url).searchParams.get('periodo') ?? ''))
      }),
    )
    iniciarSesionDePrueba(COORDINADORA)
    renderizarApp('/reportes/balance')

    expect(await screen.findByText('No se pudo cargar el balance')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText(`Balance de ${nombreDelPeriodo(MES_ACTUAL)}`)).toBeVisible()
    expect(cifra('Donaciones recibidas')).toHaveTextContent('14')
  })

  it('el Donante lo ve en Reportes, solo con lo que entregó', async () => {
    responderPorMes({
      [MES_ACTUAL]: {
        alcance: 'PROPIO_DONANTE',
        totalDonacionesRecibidas: 3,
        pesoTotalRecibidoKg: 120,
        totalMovimientosUso: 0,
        totalDescartesRegistrados: 0,
        resumenPorUnidad: [
          { unidadMedida: 'KG', recibido: 120, usado: 0, descartado: 0 },
          { unidadMedida: 'L', recibido: 0, usado: 0, descartado: 0 },
        ],
      },
    })
    await abrir(DONANTE, '/reportes')

    expect(screen.getByRole('heading', { name: 'Balance de sus donaciones' })).toBeVisible()
    expect(screen.queryByRole('link', { name: 'Volver a reportes' })).not.toBeInTheDocument()
    expect(screen.getByText('Solo usted ve estas cifras')).toBeInTheDocument()
    expect(cifra('Donaciones entregadas')).toHaveTextContent('3')
    expect(cifra('Kilos entregados')).toHaveTextContent('120')
    expect(screen.queryByText('Usos en cocina')).not.toBeInTheDocument()
    expect(filasDeLaTabla()).toEqual([
      ['Unidad', 'Recibido'],
      ['Kilos', '120'],
    ])
  })

  it('el Donante sin donaciones en el mes ve el aviso', async () => {
    await abrir(DONANTE, '/reportes')

    expect(
      screen.getByText(`No entregó donaciones en ${nombreDelPeriodo(MES_ACTUAL)}`),
    ).toBeInTheDocument()
  })

  it('el Voluntario no puede entrar', async () => {
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/reportes/balance')

    expect(
      await screen.findByRole('heading', {
        name: 'Esta sección no está habilitada para su perfil',
      }),
    ).toBeInTheDocument()
  })
})
