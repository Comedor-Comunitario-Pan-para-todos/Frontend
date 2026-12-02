import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarInventarioMock } from '@/mocks/inventario.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

async function abrirInventario() {
  iniciarSesionDePrueba()
  renderizarApp('/inventario')
  await screen.findByText('11 lotes')
}

function region() {
  return screen.getByRole('region', { name: 'Lotes en bodega' })
}

function estado() {
  return within(region()).getByRole('status')
}

function filas() {
  return within(region()).queryAllByRole('listitem')
}

async function buscar(texto: string) {
  await userEvent.type(screen.getByRole('searchbox', { name: 'Buscar insumo' }), texto, {
    delay: null,
  })
}

async function elegirEstado(estado: string) {
  await userEvent.selectOptions(screen.getByRole('combobox', { name: 'Estado' }), estado)
}

describe('buscar y filtrar el inventario', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarInventarioMock()
    servidor.use(...handlers)
  })

  it('pasa a la segunda página, que trae el lote que vence de último', async () => {
    await abrirInventario()
    const paginas = screen.getByRole('navigation', { name: 'Páginas del inventario' })
    expect(paginas).toHaveTextContent('Página 1 de 2')

    await userEvent.click(within(paginas).getByRole('button', { name: 'Siguiente' }))

    await waitFor(() => expect(filas()).toHaveLength(1))
    expect(filas()[0]).toHaveTextContent('Jabón de loza')
  })

  it('busca por el nombre del insumo y vuelve a la primera página', async () => {
    await abrirInventario()
    await userEvent.click(screen.getByRole('button', { name: 'Siguiente' }))
    await waitFor(() => expect(filas()).toHaveLength(1))

    await buscar('arroz')

    await waitFor(() => expect(estado()).toHaveTextContent('1 lote'))
    expect(filas()[0]).toHaveTextContent('Arroz Diana')
    expect(screen.queryByRole('navigation', { name: 'Páginas del inventario' })).toBeNull()
  })

  it('dice cuando la búsqueda no encuentra nada, sin el aviso de bodega vacía', async () => {
    await abrirInventario()

    await buscar('panela')

    await waitFor(() => expect(estado()).toHaveTextContent('No hay lotes de «panela».'))
    expect(filas()).toHaveLength(0)
    expect(screen.queryByText('Todavía no hay insumos')).toBeNull()
  })

  it('filtra por estado', async () => {
    await abrirInventario()

    await elegirEstado('Agotados')

    await waitFor(() => expect(estado()).toHaveTextContent('1 lote'))
    expect(filas()[0]).toHaveTextContent('Avena en hojuelas')
  })

  it('filtra los bloqueados por vencidos y ya no ofrece «Vencidos»', async () => {
    await abrirInventario()

    await elegirEstado('Bloqueados')

    await waitFor(() => expect(estado()).toHaveTextContent('1 lote'))
    expect(filas()[0]).toHaveTextContent('Leche entera')
    expect(screen.queryByRole('option', { name: 'Vencidos' })).toBeNull()
  })

  it('muestra solo los que vencen en los próximos 15 días, sin los ya vencidos', async () => {
    await abrirInventario()

    await userEvent.click(screen.getByRole('radio', { name: 'Vencen en 15 días' }))

    await waitFor(() => expect(estado()).toHaveTextContent('4 lotes'))
    expect(filas().map((fila) => fila.querySelector('p')?.textContent)).toEqual([
      'Pollo en presas',
      'Tomate chonto',
      'Pan tajado',
      'Queso campesino',
    ])
  })

  it('volver a «Todos» muestra otra vez todos los lotes', async () => {
    await abrirInventario()
    await userEvent.click(screen.getByRole('radio', { name: 'Vencen en 15 días' }))
    await waitFor(() => expect(estado()).toHaveTextContent('4 lotes'))

    await userEvent.click(screen.getByRole('radio', { name: 'Todos' }))

    await waitFor(() => expect(estado()).toHaveTextContent('11 lotes'))
  })

  it('sin resultados por los filtros deja quitarlos todos', async () => {
    await abrirInventario()
    await userEvent.click(screen.getByRole('radio', { name: 'Vencen en 15 días' }))
    await elegirEstado('Descartados')
    await waitFor(() => expect(estado()).toHaveTextContent('No hay lotes con estos filtros.'))

    await userEvent.click(screen.getByRole('button', { name: 'Quitar filtros' }))

    await waitFor(() => expect(estado()).toHaveTextContent('11 lotes'))
    expect(screen.getByRole('combobox', { name: 'Estado' })).toHaveValue('')
    expect(screen.getByRole('radio', { name: 'Todos' })).toBeChecked()
  })
})
