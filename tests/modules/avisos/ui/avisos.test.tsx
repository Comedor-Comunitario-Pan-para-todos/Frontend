import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarAvisosMock } from '@/mocks/avisos.ts'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarInventarioMock } from '@/mocks/inventario.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../app/renderizarApp.tsx'
import { servidor } from '../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'

function hoja() {
  return screen.getByRole('dialog', { name: 'Avisos de vencimiento' })
}

function grupo(nombre: RegExp) {
  return within(hoja()).getByRole('region', { name: nombre })
}

async function abrirAvisos() {
  const usuario = userEvent.setup()
  await usuario.click(
    await screen.findByRole('button', { name: 'Avisos de vencimiento: 4 lotes por revisar' }),
  )
  await within(hoja()).findByRole('region', { name: /Por vencer/ })
  return usuario
}

describe('avisos de vencimiento', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarInventarioMock()
    reiniciarAvisosMock()
    servidor.use(...handlers)
  })

  it('la campana dice cuántos lotes falta revisar y la hoja los separa', async () => {
    iniciarSesionDePrueba()
    renderizarApp('/')

    await abrirAvisos()

    const vencidos = grupo(/Vencidos y bloqueados/)
    expect(within(vencidos).getAllByRole('listitem')).toHaveLength(1)
    expect(vencidos).toHaveTextContent('Leche entera')
    expect(vencidos).toHaveTextContent('Bloqueado')
    expect(vencidos).toHaveTextContent('Venció hace 2 días')

    const porVencer = within(grupo(/Por vencer/)).getAllByRole('listitem')
    expect(porVencer.map((fila) => fila.textContent)).toEqual([
      expect.stringContaining('Pollo en presas'),
      expect.stringContaining('Tomate chonto'),
      expect.stringContaining('Pan tajado'),
    ])
    expect(porVencer[0]).toHaveTextContent('Vence mañana')
  })

  it('al marcar un lote como leído sale de la lista y baja el número', async () => {
    iniciarSesionDePrueba()
    renderizarApp('/')
    const usuario = await abrirAvisos()

    await usuario.click(
      within(hoja()).getByRole('button', { name: 'Marcar Leche entera como leído' }),
    )

    expect(await within(hoja()).findByText('Leche entera quedó marcado como leído.')).toBeVisible()
    expect(within(hoja()).queryByRole('region', { name: /Vencidos/ })).not.toBeInTheDocument()
    expect(
      screen.getByRole('button', { name: 'Avisos de vencimiento: 3 lotes por revisar' }),
    ).toBeInTheDocument()
  })

  it('si no se pudo marcar, lo dice en la tarjeta del lote y se puede volver a intentar', async () => {
    iniciarSesionDePrueba()
    renderizarApp('/')
    const usuario = await abrirAvisos()
    const marcarPan = within(hoja()).getByRole('button', { name: 'Marcar Pan tajado como leído' })

    await usuario.click(marcarPan)

    const pan = marcarPan.closest('li') as HTMLElement
    expect(await within(pan).findByRole('alert')).toHaveTextContent('No se pudo marcar como leído')

    await usuario.click(marcarPan)

    expect(await within(hoja()).findByText('Pan tajado quedó marcado como leído.')).toBeVisible()
  })

  it('«Ver en inventario» cierra la hoja y busca el insumo', async () => {
    iniciarSesionDePrueba()
    const enrutador = renderizarApp('/')
    const usuario = await abrirAvisos()

    await usuario.click(
      within(hoja()).getByRole('link', { name: 'Ver Tomate chonto en el inventario' }),
    )

    expect(enrutador.state.location.pathname).toBe('/inventario')
    expect(await screen.findByRole('searchbox', { name: 'Buscar insumo' })).toHaveValue(
      'Tomate chonto',
    )
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(await screen.findByText('1 lote')).toBeInTheDocument()
  })

  it('sin avisos pendientes lo dice', async () => {
    servidor.use(
      http.get('*/api/notificaciones', () =>
        HttpResponse.json({ data: [], total: 0, page: 1, limit: 100, totalPages: 0 }),
      ),
    )
    iniciarSesionDePrueba()
    renderizarApp('/')
    const usuario = userEvent.setup()

    await usuario.click(await screen.findByRole('button', { name: 'Avisos de vencimiento' }))

    expect(await within(hoja()).findByText('No hay avisos pendientes')).toBeVisible()
  })

  it('si no cargaron, lo dice y deja reintentar', async () => {
    let caido = true
    servidor.use(
      http.get('*/api/notificaciones', () =>
        caido
          ? HttpResponse.json(
              { statusCode: 500, message: 'Internal server error' },
              { status: 500 },
            )
          : undefined,
      ),
    )
    iniciarSesionDePrueba()
    renderizarApp('/')
    const usuario = userEvent.setup()

    await usuario.click(await screen.findByRole('button', { name: 'Avisos de vencimiento' }))
    expect(await within(hoja()).findByText('No se pudieron cargar los avisos')).toBeVisible()

    caido = false
    await usuario.click(within(hoja()).getByRole('button', { name: 'Reintentar' }))

    expect(await within(hoja()).findByRole('region', { name: /Por vencer/ })).toBeVisible()
  })

  it('el voluntario no tiene campana', async () => {
    iniciarSesionDePrueba(VOLUNTARIO)
    renderizarApp('/')

    expect(await screen.findByText('Voluntario de Prueba')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Avisos de vencimiento/ })).not.toBeInTheDocument()
  })
})
