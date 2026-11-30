import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarInventarioMock } from '@/mocks/inventario.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'

function enDias(dias: number): string {
  const [anio, mes, dia] = fechaDeHoy().split('-').map(Number)
  return new Date(Date.UTC(anio, mes - 1, dia + dias)).toISOString().slice(0, 10)
}

async function abrirFormulario(token?: string) {
  iniciarSesionDePrueba(token)
  renderizarApp('/inventario')
  await screen.findByText('11 lotes')
  await userEvent.click(screen.getByRole('button', { name: 'Registrar lote' }))
  return screen.getByRole('dialog', { name: 'Registrar lote' })
}

async function escribir(hoja: HTMLElement, campo: string, texto: string) {
  const entrada = within(hoja).getByLabelText(campo)
  await userEvent.clear(entrada)
  if (texto !== '') await userEvent.type(entrada, texto, { delay: null })
}

async function llenar(hoja: HTMLElement) {
  await escribir(hoja, 'Insumo', 'Fríjol cargamanto')
  await userEvent.selectOptions(within(hoja).getByLabelText('Categoría'), 'Granos y cereales')
  await escribir(hoja, 'Cantidad', '2,5')
  await userEvent.click(within(hoja).getByRole('radio', { name: 'Litros' }))
  await escribir(hoja, 'Fecha de vencimiento', enDias(2))
  await escribir(hoja, 'Código del lote', 'LOT-PRUEBA-01')
}

function enviar(hoja: HTMLElement) {
  return userEvent.click(within(hoja).getByRole('button', { name: 'Registrar lote' }))
}

function region() {
  return screen.getByRole('region', { name: 'Lotes en bodega' })
}

describe('registrar lote', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarInventarioMock()
    servidor.use(...handlers)
  })

  it('el voluntario registra el lote, lo confirma y lo ve en su lugar FEFO', async () => {
    const hoja = await abrirFormulario(VOLUNTARIO)
    await llenar(hoja)

    await enviar(hoja)

    expect(await screen.findByText('Lote registrado')).toBeInTheDocument()
    expect(
      screen.getByText(/^Fríjol cargamanto · 2,5 L\. Código LOT-PRUEBA-01, vence el /),
    ).toBeInTheDocument()
    expect(screen.queryByRole('dialog', { name: 'Registrar lote' })).not.toBeInTheDocument()
    await waitFor(() => expect(within(region()).getByRole('status')).toHaveTextContent('12 lotes'))
    const tercera = within(region()).getAllByRole('listitem')[2]
    expect(tercera).toHaveTextContent('Fríjol cargamanto')
    expect(tercera).toHaveTextContent('LOT-PRUEBA-01')
    expect(tercera).toHaveTextContent('Vence en 2 días')
  })

  it('empieza con la recepción de hoy, en kilos y sin fechas futuras', async () => {
    const hoja = await abrirFormulario()

    const recepcion = within(hoja).getByLabelText('Fecha de recepción')
    expect(recepcion).toHaveValue(fechaDeHoy())
    expect(recepcion).toHaveAttribute('max', fechaDeHoy())
    expect(within(hoja).getByRole('radio', { name: 'Kilogramos' })).toBeChecked()
  })

  it('pide los datos que faltan sin enviar nada', async () => {
    const hoja = await abrirFormulario()

    await enviar(hoja)

    expect(await within(hoja).findByText('Escriba el nombre del insumo.')).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Categoría')).toHaveAccessibleDescription(
      'Elija la categoría del insumo.',
    )
    expect(within(hoja).getByText('Escriba cuánto llegó.')).toBeInTheDocument()
    expect(
      within(hoja).getByText('Escriba la fecha de vencimiento del empaque.'),
    ).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Insumo')).toHaveFocus()
    expect(within(region()).getByRole('status')).toHaveTextContent('11 lotes')
  })

  it('no deja una recepción futura ni un vencimiento que no sea posterior', async () => {
    const hoja = await abrirFormulario()
    await llenar(hoja)
    await escribir(hoja, 'Fecha de recepción', enDias(1))
    await escribir(hoja, 'Fecha de vencimiento', enDias(1))

    await enviar(hoja)

    expect(
      await within(hoja).findByText('La fecha de recepción no puede ser posterior a hoy.'),
    ).toBeInTheDocument()
    expect(
      within(hoja).getByText('El vencimiento debe ser posterior a la fecha de recepción.'),
    ).toBeInTheDocument()
    expect(screen.queryByText('Lote registrado')).not.toBeInTheDocument()
  })

  it('un código que ya existe se marca en su campo', async () => {
    servidor.use(
      http.post(
        '*/api/inventario/lotes',
        () => HttpResponse.json({ statusCode: 409, message: 'Conflict' }, { status: 409 }),
        { once: true },
      ),
    )
    const hoja = await abrirFormulario()
    await llenar(hoja)

    await enviar(hoja)

    const codigo = within(hoja).getByLabelText('Código del lote')
    await waitFor(() =>
      expect(codigo).toHaveAccessibleDescription(
        'Opcional Ya hay un lote con este código. Escriba otro o déjelo vacío.',
      ),
    )
    expect(codigo).toHaveFocus()
    expect(within(hoja).queryByText('No se registró el lote')).not.toBeInTheDocument()
  })

  it('si el servidor falla lo avisa y conserva lo escrito', async () => {
    servidor.use(
      http.post(
        '*/api/inventario/lotes',
        () => HttpResponse.json({ statusCode: 500, message: 'Error' }, { status: 500 }),
        { once: true },
      ),
    )
    const hoja = await abrirFormulario()
    await llenar(hoja)

    await enviar(hoja)

    expect(await within(hoja).findByText('No se registró el lote')).toBeInTheDocument()
    expect(within(hoja).getByText(/Lo que escribió sigue aquí\./)).toBeInTheDocument()
    expect(within(hoja).getByLabelText('Insumo')).toHaveValue('Fríjol cargamanto')
    expect(within(hoja).getByRole('radio', { name: 'Litros' })).toBeChecked()
  })

  it('cancelar cierra el formulario sin registrar nada', async () => {
    const hoja = await abrirFormulario()
    await llenar(hoja)

    await userEvent.click(within(hoja).getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog', { name: 'Registrar lote' })).not.toBeInTheDocument()
    expect(within(region()).getByRole('status')).toHaveTextContent('11 lotes')
  })
})
