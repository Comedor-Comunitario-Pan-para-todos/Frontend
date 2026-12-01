import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarDescartesMock } from '@/mocks/descartes.ts'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarInventarioMock } from '@/mocks/inventario.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const UN_DIA_MS = 86_400_000

function haceDias(dias: number) {
  return fechaDeHoy(new Date(Date.now() - dias * UN_DIA_MS))
}

function descartesMostrados() {
  const region = screen.getByRole('region', { name: 'Descartes registrados' })
  return within(region)
    .queryAllByRole('listitem')
    .map((fila) => within(fila).getAllByRole('paragraph')[0]?.textContent)
}

function filaDe(insumo: string) {
  const fila = screen
    .getAllByRole('listitem')
    .find((elemento) => elemento.textContent?.includes(insumo))
  if (!fila) throw new Error(`No está la fila de ${insumo}`)
  return fila
}

async function abrirHistorial() {
  renderizarApp('/inventario/descartes')
  await screen.findByText('3 descartes')
}

function respuestaDePagina(pagina: number) {
  return {
    data: [
      {
        id: `d-${pagina}`,
        lote: {
          id: 'l-1',
          codigoLote: 'LOT-2026-ARRO-0001',
          nombreInsumo: pagina === 1 ? 'Arroz' : 'Lentejas',
          unidadMedida: 'KG',
        },
        cantidad: '1.00',
        motivo: 'VENCIMIENTO_FECHA',
        evaluadoPor: null,
        autorizadoPorUsuario: { id: 'u-1', nombreCompleto: 'Ana Torres' },
        registradoPorUsuario: { id: 'u-2', nombreCompleto: 'Marta Gómez' },
        fechaHora: '2026-11-20T15:00:00.000Z',
      },
    ],
    total: 11,
    page: pagina,
    limit: 10,
    totalPages: 2,
  }
}

describe('historial de descartes', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarInventarioMock()
    reiniciarDescartesMock()
    servidor.use(...handlers)
    iniciarSesionDePrueba()
  })

  it('lista los descartes con su motivo y los responsables, primero los recientes', async () => {
    await abrirHistorial()

    expect(screen.getByRole('heading', { name: 'Descartes' })).toBeInTheDocument()
    expect(descartesMostrados()).toEqual(['Leche entera', 'Tomate chonto', 'Atún en lata'])
    const leche = filaDe('Leche entera')
    expect(leche).toHaveTextContent('LOT-2026-LECH-0001')
    expect(leche).toHaveTextContent('6 L')
    expect(leche).toHaveTextContent('Se venció')
    expect(leche).toHaveTextContent('Evaluó Don Jairo, cocinero')
    expect(within(leche).getByText('Autorizó').nextSibling).toHaveTextContent(
      'Coordinación de Prueba',
    )
    expect(within(leche).getByText('Registró').nextSibling).toHaveTextContent(
      'Coordinación de Prueba',
    )
    expect(filaDe('Tomate chonto')).not.toHaveTextContent('Evaluó')
  })

  it('filtra por motivo', async () => {
    await abrirHistorial()

    await userEvent.selectOptions(screen.getByLabelText('Motivo'), 'Empaque roto o abierto')

    expect(await screen.findByText('1 descarte')).toBeInTheDocument()
    expect(descartesMostrados()).toEqual(['Atún en lata'])
  })

  it('filtra por rango de fechas', async () => {
    await abrirHistorial()

    await userEvent.type(screen.getByLabelText('Desde'), haceDias(5))

    expect(await screen.findByText('2 descartes')).toBeInTheDocument()
    expect(descartesMostrados()).toEqual(['Leche entera', 'Tomate chonto'])

    await userEvent.type(screen.getByLabelText('Hasta'), haceDias(2))

    expect(await screen.findByText('1 descarte')).toBeInTheDocument()
    expect(descartesMostrados()).toEqual(['Tomate chonto'])
  })

  it('sin resultados permite quitar los filtros', async () => {
    await abrirHistorial()
    await userEvent.selectOptions(screen.getByLabelText('Motivo'), 'Se contaminó con otro alimento')
    await screen.findByText('No hay descartes con estos filtros.')
    expect(screen.queryByText('Todavía no hay descartes')).not.toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }))

    expect(await screen.findByText('3 descartes')).toBeInTheDocument()
    expect(screen.getByLabelText('Motivo')).toHaveDisplayValue('Todos')
  })

  it('cuando no hay ningún descarte lo dice', async () => {
    servidor.use(
      http.get('*/api/descartes', () =>
        HttpResponse.json({ data: [], total: 0, page: 1, limit: 10, totalPages: 1 }),
      ),
    )
    renderizarApp('/inventario/descartes')

    expect(await screen.findByText('Todavía no hay descartes')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Quitar filtros' })).not.toBeInTheDocument()
  })

  it('si falla la consulta permite reintentar', async () => {
    servidor.use(
      http.get(
        '*/api/descartes',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    renderizarApp('/inventario/descartes')

    expect(await screen.findByText('No se pudieron cargar los descartes')).toBeInTheDocument()

    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('3 descartes')).toBeInTheDocument()
  })

  it('distingue a quién autorizó de quién registró', async () => {
    servidor.use(http.get('*/api/descartes', () => HttpResponse.json(respuestaDePagina(1))))
    renderizarApp('/inventario/descartes')

    await screen.findByText('Arroz')

    const arroz = filaDe('Arroz')
    expect(within(arroz).getByText('Autorizó').nextSibling).toHaveTextContent('Ana Torres')
    expect(within(arroz).getByText('Registró').nextSibling).toHaveTextContent('Marta Gómez')
  })

  it('pasa de página y vuelve a la primera al cambiar un filtro', async () => {
    servidor.use(
      http.get('*/api/descartes', ({ request }) => {
        const pagina = Number(new URL(request.url).searchParams.get('page'))
        return HttpResponse.json(respuestaDePagina(pagina))
      }),
    )
    renderizarApp('/inventario/descartes')
    await screen.findByText('Arroz')

    const paginas = screen.getByRole('navigation', { name: 'Páginas de descartes' })
    await userEvent.click(within(paginas).getByRole('button', { name: /siguiente/i }))

    expect(await screen.findByText('Lentejas')).toBeInTheDocument()
    expect(screen.queryByText('Arroz')).not.toBeInTheDocument()

    await userEvent.selectOptions(screen.getByLabelText('Motivo'), 'Se venció')

    expect(await screen.findByText('Arroz')).toBeInTheDocument()
  })

  it('después de descartar, el historial muestra el nuevo descarte', async () => {
    renderizarApp('/inventario')
    await screen.findByText('11 lotes')
    await userEvent.click(screen.getByRole('button', { name: 'Acciones de Pollo en presas' }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Descartar' }))
    const hoja = screen.getByRole('dialog', { name: 'Descartar alimentos' })
    await within(hoja).findByRole('option', { name: 'Coordinación de Prueba (usted)' })
    await userEvent.type(within(hoja).getByLabelText('Cantidad a descartar'), '2', {
      delay: null,
    })
    await userEvent.selectOptions(within(hoja).getByLabelText('Motivo'), 'Se venció')
    await userEvent.click(within(hoja).getByRole('button', { name: 'Registrar descarte' }))
    await screen.findByText('Descarte registrado')

    await userEvent.click(screen.getByRole('link', { name: 'Ver descartes' }))

    expect(await screen.findByText('4 descartes')).toBeInTheDocument()
    await waitFor(() => expect(descartesMostrados()[0]).toBe('Pollo en presas'))
    expect(filaDe('Pollo en presas')).toHaveTextContent('2 kg')
  })
})
