import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarDescartesMock } from '@/mocks/descartes.ts'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarInventarioMock } from '@/mocks/inventario.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'

async function abrirDescarte(token?: string, insumo = 'Pollo en presas') {
  iniciarSesionDePrueba(token)
  renderizarApp('/inventario')
  await screen.findByText('11 lotes')
  await userEvent.click(screen.getByRole('button', { name: `Acciones de ${insumo}` }))
  await userEvent.click(screen.getByRole('menuitem', { name: 'Descartar' }))
  return screen.getByRole('dialog', { name: 'Descartar alimentos' })
}

async function escribirCantidad(hoja: HTMLElement, texto: string) {
  const cantidad = within(hoja).getByLabelText('Cantidad a descartar')
  await userEvent.clear(cantidad)
  await userEvent.type(cantidad, texto, { delay: null })
}

async function llenar(hoja: HTMLElement) {
  await escribirCantidad(hoja, '4,25')
  await userEvent.selectOptions(
    within(hoja).getByLabelText('Motivo'),
    'Falló la nevera o el congelador',
  )
  await userEvent.type(within(hoja).getByLabelText('Evaluado por'), 'Don Jairo', { delay: null })
}

function enviar(hoja: HTMLElement) {
  return userEvent.click(within(hoja).getByRole('button', { name: 'Registrar descarte' }))
}

function filaDe(insumo: string) {
  const region = screen.getByRole('region', { name: 'Lotes en bodega' })
  const fila = within(region)
    .getAllByRole('listitem')
    .find((elemento) => elemento.textContent?.includes(insumo))
  if (!fila) throw new Error(`No está la fila de ${insumo}`)
  return fila
}

describe('descartar alimentos de un lote', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarInventarioMock()
    reiniciarDescartesMock()
    servidor.use(...handlers)
  })

  it('la Coordinadora descarta, lo confirma y la existencia del lote baja', async () => {
    const hoja = await abrirDescarte()
    expect(within(hoja).getByText(/Quedan/)).toHaveTextContent('Quedan 18 kg')
    expect(await within(hoja).findByLabelText('Coordinadora que autorizó')).toHaveDisplayValue(
      'Coordinación de Prueba (usted)',
    )
    await llenar(hoja)

    await enviar(hoja)

    expect(await screen.findByText('Descarte registrado')).toBeInTheDocument()
    expect(
      screen.getByText(
        'Pollo en presas: 4,25 kg. Falló la nevera o el congelador. Autorizó Coordinación de Prueba.',
      ),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Descartar alimentos' })).not.toBeInTheDocument()
    await waitFor(() => expect(filaDe('Pollo en presas')).toHaveTextContent('13,75 kg'))
  })

  it('pide los datos que faltan sin enviar nada', async () => {
    const hoja = await abrirDescarte(VOLUNTARIO)
    await within(hoja).findByRole('option', { name: 'Ana Torres' })

    await enviar(hoja)

    expect(await within(hoja).findByText('Escriba cuánto se descarta.')).toBeInTheDocument()
    expect(within(hoja).getByText('Elija el motivo del descarte.')).toBeInTheDocument()
    expect(within(hoja).getByText('Elija quién autorizó el descarte.')).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Cantidad a descartar')).toHaveFocus()
    expect(screen.queryByText('Descarte registrado')).not.toBeInTheDocument()
  })

  it('no deja descartar más de lo que queda en el lote', async () => {
    const hoja = await abrirDescarte()
    await llenar(hoja)
    await escribirCantidad(hoja, '18,01')

    await enviar(hoja)

    expect(await within(hoja).findByText('Solo quedan 18 kg en este lote.')).toBeInTheDocument()
    expect(screen.queryByText('Descarte registrado')).not.toBeInTheDocument()
  })

  it.each(['1,255', 'dos', '1.2.3'])('no acepta «%s» como cantidad', async (texto) => {
    const hoja = await abrirDescarte()
    await llenar(hoja)
    await escribirCantidad(hoja, texto)

    await enviar(hoja)

    expect(
      await within(hoja).findByText('Escriba solo números, con máximo 2 decimales. Ej.: 1,5'),
    ).toBeInTheDocument()
  })

  it('si otra persona descontó antes, lo marca en la cantidad', async () => {
    servidor.use(
      http.post(
        '*/api/descartes',
        () => HttpResponse.json({ statusCode: 409, message: 'Conflict' }, { status: 409 }),
        { once: true },
      ),
    )
    const hoja = await abrirDescarte()
    await llenar(hoja)

    await enviar(hoja)

    const cantidad = within(hoja).getByLabelText('Cantidad a descartar')
    await waitFor(() =>
      expect(cantidad).toHaveAccessibleDescription(
        'En kg Otra persona descontó de este lote. Cierre y vuelva a abrirlo para ver lo que queda.',
      ),
    )
    expect(cantidad).toHaveFocus()
    expect(within(hoja).queryByText('No se registró el descarte')).not.toBeInTheDocument()
  })

  it('si el servidor falla lo avisa y conserva lo escrito', async () => {
    servidor.use(
      http.post(
        '*/api/descartes',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    const hoja = await abrirDescarte()
    await llenar(hoja)

    await enviar(hoja)

    expect(await within(hoja).findByText('No se registró el descarte')).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Cantidad a descartar')).toHaveValue('4,25')
    expect(within(hoja).getByLabelText('Evaluado por')).toHaveValue('Don Jairo')
  })

  it('un lote sin existencia no ofrece descartar', async () => {
    iniciarSesionDePrueba()
    renderizarApp('/inventario')
    await screen.findByText('11 lotes')

    expect(within(filaDe('Avena en hojuelas')).queryByRole('button')).not.toBeInTheDocument()
    expect(within(filaDe('Lentejas')).getByRole('button')).toHaveAccessibleName(
      'Acciones de Lentejas',
    )
  })

  it('cancelar cierra sin registrar nada', async () => {
    const hoja = await abrirDescarte()
    await llenar(hoja)

    await userEvent.click(within(hoja).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog', { name: 'Descartar alimentos' })).not.toBeInTheDocument()
    expect(filaDe('Pollo en presas')).toHaveTextContent('18 kg')
  })
})
