import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarInventarioMock } from '@/mocks/inventario.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'

function region() {
  return screen.getByRole('region', { name: 'Lotes en bodega' })
}

function filas() {
  return within(region()).queryAllByRole('listitem')
}

function responderPagina(data: unknown[]) {
  servidor.use(
    http.get('*/api/inventario/lotes', () =>
      HttpResponse.json({ data, total: data.length, page: 1, limit: 10, totalPages: 1 }),
    ),
  )
}

describe('inventario', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarInventarioMock()
    servidor.use(...handlers)
  })

  it('el voluntario ve los lotes en orden FEFO con su semáforo', async () => {
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/inventario')

    expect(await screen.findByText('11 lotes')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Inventario', level: 1 })).toBeInTheDocument()
    expect(filas()).toHaveLength(10)
    expect(filas()[0]).toHaveTextContent('Leche entera')
    expect(filas()[0]).toHaveTextContent('Bloqueado: venció hace 2 días')
    expect(filas()[1]).toHaveTextContent('Pollo en presas')
    expect(filas()[1]).toHaveTextContent('Vence mañana')
    expect(filas()[1]).toHaveTextContent('18 kg')
  })

  it('muestra la categoría, el código y las fechas de cada lote', async () => {
    iniciarSesionDePrueba()
    renderizarApp('/inventario')

    await screen.findByText('11 lotes')
    const tomate = filas().find((fila) => fila.textContent.includes('Tomate chonto'))

    expect(tomate).toHaveTextContent('Frutas y verduras')
    expect(tomate).toHaveTextContent(/LOT-\d{4}-TOMA-0001/)
    expect(tomate).toHaveTextContent('12,5 kg')
    expect(within(tomate as HTMLElement).getByText('Recibido')).toBeInTheDocument()
    expect(within(tomate as HTMLElement).getByText('Vence')).toBeInTheDocument()
  })

  it('un lote agotado dice «Agotado»', async () => {
    responderPagina([
      {
        id: 'l-1',
        codigoLote: 'LOT-1',
        nombreInsumo: 'Avena',
        categoria: 'Granos y cereales',
        cantidadInicial: 10,
        cantidadActual: 0,
        unidadMedida: 'KG',
        fechaRecepcion: '2026-01-01T00:00:00.000Z',
        fechaVencimiento: '2099-01-01T00:00:00.000Z',
        estado: 'AGOTADO',
      },
    ])
    iniciarSesionDePrueba()
    renderizarApp('/inventario')

    expect(await screen.findByText('1 lote')).toBeInTheDocument()
    expect(filas()[0]).toHaveTextContent('Agotado')
    expect(filas()[0]).toHaveTextContent(/Cantidad:\s*0 kg/)
  })

  it('cada fecha va con su nombre', async () => {
    responderPagina([
      {
        id: 'l-1',
        codigoLote: 'LOT-1',
        nombreInsumo: 'Arroz',
        categoria: 'Granos y cereales',
        cantidadInicial: 10,
        cantidadActual: 10,
        unidadMedida: 'KG',
        fechaRecepcion: '2026-01-01T00:00:00.000Z',
        fechaVencimiento: '2099-03-15T00:00:00.000Z',
        estado: 'DISPONIBLE',
      },
    ])
    iniciarSesionDePrueba()
    renderizarApp('/inventario')

    await screen.findByText('1 lote')

    expect(within(filas()[0] as HTMLElement).getByText('Recibido').parentElement).toHaveTextContent(
      'Recibido1 ene 2026',
    )
    expect(within(filas()[0] as HTMLElement).getByText('Vence').parentElement).toHaveTextContent(
      'Vence15 mar 2099',
    )
  })

  it('sin lotes avisa que todavía no hay insumos', async () => {
    responderPagina([])
    iniciarSesionDePrueba()
    renderizarApp('/inventario')

    expect(await screen.findByText('Todavía no hay insumos')).toBeInTheDocument()
    expect(filas()).toHaveLength(0)
  })

  it('si falla la carga deja reintentar', async () => {
    servidor.use(
      http.get(
        '*/api/inventario/lotes',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    iniciarSesionDePrueba()
    renderizarApp('/inventario')

    expect(await screen.findByText('No se pudo cargar el inventario')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('11 lotes')).toBeInTheDocument()
  })
})
