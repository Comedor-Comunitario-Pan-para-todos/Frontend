import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { periodoAnterior, periodoDe } from '@/modules/reportes/domain/periodoDeGestion.ts'
import { nombreDelPeriodo } from '@/modules/reportes/ui/gestion/nombreDelPeriodo.ts'
import { nombreDelDia } from '@/modules/reportes/ui/gestion/textosDelDia.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const PRESIDENTE = 'mock-token.mock-2'
const VOLUNTARIO = 'mock-token.mock-3'
const DONANTE = 'mock-token.mock-4'
const MES_ACTUAL = periodoDe(fechaDeHoy())
const MES_PASADO = periodoAnterior(MES_ACTUAL)

function reporte(periodo: string, cambios: Record<string, unknown> = {}) {
  return {
    periodo,
    turnosEmitidos: 1450,
    turnosAtendidos: 1420,
    diasAtencion: 13,
    descartesRegistrados: 4,
    actasAutorizadas: 2,
    asistenciaDiaria: [],
    descartesPorUnidad: [
      { unidadMedida: 'KG', cantidad: 7.5 },
      { unidadMedida: 'L', cantidad: 6 },
    ],
    fotos: [],
    ...cambios,
  }
}

function responderPorMes(cambiosDelMes: Record<string, Record<string, unknown>> = {}) {
  servidor.use(
    http.get('*/api/reportes/gestion', ({ request }) => {
      const periodo = new URL(request.url).searchParams.get('periodo') ?? ''
      return HttpResponse.json(reporte(periodo, cambiosDelMes[periodo]))
    }),
  )
}

function cifra(titulo: string) {
  const fila = screen
    .getAllByRole('listitem')
    .find((elemento) => elemento.textContent?.startsWith(titulo))
  if (!fila) throw new Error(`No está la cifra ${titulo}`)
  return fila
}

function barra(grafico: HTMLElement, dia: string) {
  const elemento = grafico.querySelector(`[data-fecha="${MES_ACTUAL}-${dia}"]`)
  if (!elemento) throw new Error(`No está la barra del día ${dia}`)
  return elemento
}

async function abrirInforme(token?: string) {
  iniciarSesionDePrueba(token)
  renderizarApp('/reportes/gestion')
  await screen.findByText(`Informe de ${nombreDelPeriodo(MES_ACTUAL)}`)
}

describe('informe de gestión', () => {
  beforeEach(() => {
    localStorage.clear()
    servidor.use(...handlers)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('muestra las cifras del mes actual con el aviso de privacidad', async () => {
    responderPorMes()
    await abrirInforme()

    expect(screen.getByRole('heading', { name: 'Informe de gestión' })).toBeInTheDocument()
    expect(screen.getByLabelText('Mes del informe')).toHaveDisplayValue(
      nombreDelPeriodo(MES_ACTUAL),
    )
    expect(screen.getByText('Solo cifras del comedor (Ley 1581)')).toBeInTheDocument()
    expect(cifra('Raciones entregadas')).toHaveTextContent('1.420')
    expect(cifra('Raciones entregadas')).toHaveTextContent('De 1.450 turnos entregados (98 %)')
    expect(cifra('Días de atención')).toHaveTextContent('13')
    expect(cifra('Días de atención')).toHaveTextContent('Con al menos una ración entregada')
    expect(cifra('Descartes registrados')).toHaveTextContent(/^Descartes registrados4$/)
    expect(cifra('Actas autorizadas')).toHaveTextContent(/^Actas autorizadas2$/)
    expect(cifra('Actas autorizadas').querySelectorAll('p')).toHaveLength(2)
    const descartado = screen.getByRole('region', { name: 'Lo descartado en el mes' })
    expect(within(descartado).getByText('7,5 kg')).toBeInTheDocument()
    expect(within(descartado).getByText('6 L')).toBeInTheDocument()
  })

  it('el Presidente de la JAC también lo ve', async () => {
    responderPorMes()
    await abrirInforme(PRESIDENTE)

    expect(cifra('Raciones entregadas')).toHaveTextContent('1.420')
  })

  it('al elegir otro mes muestra sus cifras', async () => {
    responderPorMes({ [MES_PASADO]: { turnosAtendidos: 980, turnosEmitidos: 1000 } })
    await abrirInforme()

    await userEvent.selectOptions(
      screen.getByLabelText('Mes del informe'),
      nombreDelPeriodo(MES_PASADO),
    )

    expect(
      await screen.findByText(`Informe de ${nombreDelPeriodo(MES_PASADO)}`),
    ).toBeInTheDocument()
    expect(cifra('Raciones entregadas')).toHaveTextContent('980')
    expect(cifra('Raciones entregadas')).toHaveTextContent('De 1.000 turnos entregados (98 %)')
  })

  it('ofrece los últimos 12 meses, empezando por el actual', async () => {
    responderPorMes()
    await abrirInforme()

    const opciones = within(screen.getByLabelText('Mes del informe')).getAllByRole('option')
    expect(opciones).toHaveLength(12)
    expect(opciones[0]).toHaveTextContent(nombreDelPeriodo(MES_ACTUAL))
    expect(opciones[1]).toHaveTextContent(nombreDelPeriodo(MES_PASADO))
  })

  it('un mes sin turnos ni descartes lo dice', async () => {
    responderPorMes({
      [MES_ACTUAL]: {
        turnosEmitidos: 0,
        turnosAtendidos: 0,
        diasAtencion: 0,
        descartesRegistrados: 0,
        actasAutorizadas: 0,
        descartesPorUnidad: [],
      },
    })
    await abrirInforme()

    expect(screen.getByText(`Sin actividad en ${nombreDelPeriodo(MES_ACTUAL)}`)).toBeInTheDocument()
    expect(screen.queryByText('Raciones entregadas')).not.toBeInTheDocument()
  })

  it('un mes sin turnos pero con descartes muestra las cifras', async () => {
    responderPorMes({
      [MES_ACTUAL]: { turnosEmitidos: 0, turnosAtendidos: 0, diasAtencion: 0, actasAutorizadas: 0 },
    })
    await abrirInforme()

    expect(cifra('Raciones entregadas')).toHaveTextContent('No se entregaron turnos')
    expect(cifra('Descartes registrados')).toHaveTextContent('4')
  })

  it('un mes que solo tiene actas autorizadas muestra las cifras', async () => {
    responderPorMes({
      [MES_ACTUAL]: {
        turnosEmitidos: 0,
        turnosAtendidos: 0,
        diasAtencion: 0,
        descartesRegistrados: 0,
        descartesPorUnidad: [],
      },
    })
    await abrirInforme()

    expect(cifra('Actas autorizadas')).toHaveTextContent('2')
  })

  it('un mes con turnos y sin descartes lo aclara', async () => {
    responderPorMes({ [MES_ACTUAL]: { descartesRegistrados: 0, descartesPorUnidad: [] } })
    await abrirInforme()

    expect(screen.getByText('No se descartaron alimentos este mes.')).toBeInTheDocument()
  })

  it('un turno en singular', async () => {
    responderPorMes({ [MES_ACTUAL]: { turnosEmitidos: 1, turnosAtendidos: 1 } })
    await abrirInforme()

    expect(cifra('Raciones entregadas')).toHaveTextContent('De 1 turno entregado (100 %)')
  })

  it('grafica las raciones de cada día y señala el de más raciones', async () => {
    responderPorMes({
      [MES_ACTUAL]: {
        asistenciaDiaria: [
          { fecha: `${MES_ACTUAL}-03`, turnosEmitidos: 43, turnosAtendidos: 41 },
          { fecha: `${MES_ACTUAL}-05`, turnosEmitidos: 52, turnosAtendidos: 51 },
          { fecha: `${MES_ACTUAL}-07`, turnosEmitidos: 40, turnosAtendidos: 38 },
          { fecha: `${MES_ACTUAL}-09`, turnosEmitidos: 3, turnosAtendidos: 0 },
        ],
      },
    })
    await abrirInforme()

    const grafico = screen.getByRole('region', { name: 'Raciones entregadas por día' })
    expect(within(grafico).getByText('Día con más raciones')).toBeInTheDocument()
    expect(within(grafico).getByText(/51 raciones de 52 turnos/)).toBeInTheDocument()

    const filas = within(within(grafico).getByRole('table')).getAllByRole('row').slice(1)
    expect(filas.map((fila) => fila.textContent)).toEqual([
      `${nombreDelDia(`${MES_ACTUAL}-03`)}4143`,
      `${nombreDelDia(`${MES_ACTUAL}-05`)}5152`,
      `${nombreDelDia(`${MES_ACTUAL}-07`)}3840`,
      `${nombreDelDia(`${MES_ACTUAL}-09`)}03`,
    ])
    expect(barra(grafico, '09').querySelector('rect.fill-primary')).toBeNull()

    const alturaDe = (dia: string) =>
      Number(barra(grafico, dia).querySelector('rect.fill-primary')?.getAttribute('height'))
    expect(alturaDe('05') / alturaDe('07')).toBeCloseTo(51 / 38)

    await userEvent.hover(barra(grafico, '07'))

    expect(within(grafico).queryByText('Día con más raciones')).not.toBeInTheDocument()
    expect(within(grafico).getByText(/38 raciones de 40 turnos/)).toBeInTheDocument()
  })

  it('un mes sin días de atención lo dice en el gráfico', async () => {
    responderPorMes()
    await abrirInforme()

    const grafico = screen.getByRole('region', { name: 'Raciones entregadas por día' })
    expect(within(grafico).getByText('Este mes no hubo días de atención.')).toBeInTheDocument()
  })

  it('antes de imprimir recuerda que el informe es confidencial', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
    responderPorMes()
    await abrirInforme()

    await userEvent.click(screen.getByRole('button', { name: 'Imprimir informe' }))

    const hoja = screen.getByRole('dialog', { name: 'Antes de imprimir' })
    expect(hoja).toHaveTextContent(
      `El informe de ${nombreDelPeriodo(MES_ACTUAL)} es de uso confidencial de la Junta de Acción Comunal.`,
    )
    expect(hoja).toHaveTextContent('(Ley 1581)')
    expect(imprimir).not.toHaveBeenCalled()

    await userEvent.click(within(hoja).getByRole('button', { name: 'Imprimir' }))

    await waitFor(() => expect(imprimir).toHaveBeenCalledOnce())
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
  })

  it('cancelar la impresión no imprime', async () => {
    const imprimir = vi.spyOn(window, 'print').mockImplementation(() => {})
    responderPorMes()
    await abrirInforme()

    await userEvent.click(screen.getByRole('button', { name: 'Imprimir informe' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await new Promise((listo) => requestAnimationFrame(listo))
    expect(imprimir).not.toHaveBeenCalled()
  })

  it('si falla la consulta permite reintentar', async () => {
    responderPorMes()
    servidor.use(
      http.get(
        '*/api/reportes/gestion',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    iniciarSesionDePrueba()
    renderizarApp('/reportes/gestion')

    expect(await screen.findByText('No se pudo cargar el informe')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Imprimir informe' })).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('1.420')).toBeInTheDocument()
  })

  it.each([
    ['la Coordinadora', undefined],
    ['el Presidente de la JAC', PRESIDENTE],
  ])('%s entra desde Reportes y vuelve', async (_rol, token) => {
    responderPorMes()
    iniciarSesionDePrueba(token)
    renderizarApp('/reportes')

    await userEvent.click(await screen.findByRole('link', { name: /Informe de gestión/ }))
    expect(await screen.findByRole('heading', { name: 'Informe de gestión' })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: 'Volver a reportes' }))
    expect(await screen.findByRole('heading', { name: 'Reportes', level: 1 })).toBeInTheDocument()
  })

  it('el Donante no ve la entrada al informe en Reportes', async () => {
    iniciarSesionDePrueba(DONANTE)
    renderizarApp('/reportes')

    expect(
      await screen.findByRole('heading', { name: 'Balance de sus donaciones' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: /Informe de gestión/ })).not.toBeInTheDocument()
  })

  it.each([VOLUNTARIO, DONANTE])('%s no puede entrar', async (token) => {
    iniciarSesionDePrueba(token)
    renderizarApp('/reportes/gestion')

    expect(
      await screen.findByText('Esta sección no está habilitada para su perfil'),
    ).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Informe de gestión' })).not.toBeInTheDocument()
  })
})
