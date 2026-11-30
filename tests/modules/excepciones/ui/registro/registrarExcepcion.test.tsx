import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it } from 'vitest'
import { reiniciarBeneficiariosMock } from '@/mocks/beneficiarios.ts'
import { reiniciarCuentasMock } from '@/mocks/cuentas.ts'
import { reiniciarExcepcionesMock } from '@/mocks/excepciones.ts'
import { handlers } from '@/mocks/handlers.ts'
import { reiniciarTurnosMock } from '@/mocks/turnos.ts'
import {
  iniciarSesionDePrueba,
  renderizarApp,
  TOKEN_COORDINADORA,
} from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const VOLUNTARIO = 'mock-token.mock-3'
const RUTA = '*/api/excepciones-entrega'
const RUTA_AUTORIZADORES = `${RUTA}/autorizadores`

async function buscarTurno(texto: string, nombre: RegExp, token = VOLUNTARIO) {
  const usuario = userEvent.setup()
  iniciarSesionDePrueba(token)
  renderizarApp('/turnos')
  await usuario.type(await screen.findByRole('searchbox', { name: 'Buscar persona' }), texto)
  await usuario.click(await screen.findByRole('button', { name: nombre }))
  return usuario
}

const turnoDeRosa = (token?: string) => buscarTurno('Rosa', /Rosa Martínez de Osorio/, token)
const turnoDeJose = () => buscarTurno('Aníbal', /José Aníbal Ospina Giraldo/)

function ventana() {
  return screen.getByRole('dialog', { name: 'Registrar excepción' })
}

async function abrirVentana(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.click(await screen.findByRole('button', { name: 'Registrar excepción' }))
  await within(ventana()).findByRole('option', { name: /Ana Torres/ })
}

async function diligenciar(usuario: ReturnType<typeof userEvent.setup>) {
  const dentro = within(ventana())
  await usuario.click(dentro.getByRole('radio', { name: 'Ración extra' }))
  await usuario.click(dentro.getByRole('button', { name: 'Agregar uno' }))
  await usuario.type(
    dentro.getByRole('textbox', { name: 'Justificación' }),
    'Cuida a su esposo, que no puede venir.',
  )
  await usuario.selectOptions(
    dentro.getByRole('combobox', { name: 'Coordinadora que autorizó' }),
    'Ana Torres',
  )
}

async function guardar(usuario: ReturnType<typeof userEvent.setup>) {
  await usuario.click(within(ventana()).getByRole('button', { name: 'Guardar excepción' }))
}

describe('registrar la excepción de un turno', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarBeneficiariosMock()
    reiniciarCuentasMock()
    reiniciarTurnosMock()
    reiniciarExcepcionesMock()
    servidor.use(...handlers)
  })

  it('la ventana empieza sin nada elegido, con la persona, su turno y cantidad 1', async () => {
    const usuario = await turnoDeRosa()
    await abrirVentana(usuario)

    const dentro = within(ventana())
    expect(dentro.getByText('Rosa Martínez de Osorio')).toBeVisible()
    expect(dentro.getByText('#001')).toBeVisible()
    for (const opcion of dentro.getAllByRole('radio')) expect(opcion).not.toBeChecked()
    expect(dentro.getAllByRole('radio')).toHaveLength(2)
    expect(dentro.getByRole('status')).toHaveTextContent('1')
    expect(dentro.getByRole('button', { name: 'Quitar uno' })).toBeDisabled()
    expect(dentro.getByRole('textbox', { name: 'Justificación' })).toHaveValue('')
    expect(dentro.getByRole('combobox')).toHaveDisplayValue('Elija a la Coordinadora')
  })

  it('el voluntario solo puede elegir entre las Coordinadoras activas', async () => {
    const usuario = await turnoDeRosa()
    await abrirVentana(usuario)

    const opciones = within(ventana()).getAllByRole('option')
    expect(opciones.map((opcion) => opcion.textContent)).toEqual([
      'Elija a la Coordinadora',
      'Ana Torres',
      'Coordinación de Prueba',
    ])
  })

  it('guarda, lo confirma y la tarjeta reemplaza al botón', async () => {
    const usuario = await turnoDeRosa()
    await abrirVentana(usuario)
    await diligenciar(usuario)
    await guardar(usuario)

    const tarjeta = await screen.findByRole('article', { name: 'Excepción registrada hoy' })
    expect(within(tarjeta).getByText('Ración extra · 2 raciones')).toBeVisible()
    expect(within(tarjeta).getByText('Cuida a su esposo, que no puede venir.')).toBeVisible()
    expect(within(tarjeta).getByText(/^Autorizó Ana Torres · /)).toBeVisible()
    expect(
      screen.getByText('Rosa Martínez de Osorio: ración extra, 2 raciones. Autorizó Ana Torres.'),
    ).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Registrar excepción' })).not.toBeInTheDocument()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getByRole('radio', { name: 'Excepciones (2)' })).toBeInTheDocument()
  })

  it('sin tipo, justificación ni Coordinadora no llama al servidor (HU-19)', async () => {
    let llamadas = 0
    servidor.use(
      http.post(RUTA, () => {
        llamadas += 1
        return HttpResponse.json({}, { status: 500 })
      }),
    )
    const usuario = await turnoDeRosa()
    await abrirVentana(usuario)
    await guardar(usuario)

    const dentro = within(ventana())
    expect(await dentro.findByText('Elija qué se entrega.')).toBeVisible()
    expect(dentro.getByText('Escriba la justificación.')).toBeVisible()
    expect(dentro.getByText('Elija quién autorizó la entrega.')).toBeVisible()
    expect(llamadas).toBe(0)
  })

  it('cuando registra la Coordinadora, ella aparece elegida y la puede cambiar', async () => {
    const usuario = await turnoDeRosa(TOKEN_COORDINADORA)
    await abrirVentana(usuario)

    const lista = within(ventana()).getByRole('combobox')
    expect(lista).toHaveDisplayValue('Coordinación de Prueba (usted)')
    expect(lista).toHaveAccessibleDescription('Se eligió su nombre porque usted está registrando.')

    await usuario.selectOptions(lista, 'Ana Torres')
    expect(lista).toHaveDisplayValue('Ana Torres')
    expect(lista).not.toHaveAccessibleDescription()
  })

  it('si falla, cierra la ventana y «Reintentar» guarda lo mismo', async () => {
    const usuario = await turnoDeJose()
    await abrirVentana(usuario)
    await diligenciar(usuario)
    await guardar(usuario)

    expect(await screen.findByText('No se guardó la excepción')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    const tarjeta = await screen.findByRole('article', { name: 'Excepción registrada hoy' })
    expect(within(tarjeta).getByText('Ración extra · 2 raciones')).toBeVisible()
  })

  it('después de fallar, al volver a abrir sigue lo escrito y se retira el aviso', async () => {
    const usuario = await turnoDeJose()
    await abrirVentana(usuario)
    await diligenciar(usuario)
    await guardar(usuario)
    await screen.findByText('No se guardó la excepción')
    await abrirVentana(usuario)

    const dentro = within(ventana())
    expect(dentro.getByRole('radio', { name: 'Ración extra' })).toBeChecked()
    expect(dentro.getByRole('status')).toHaveTextContent('2')
    expect(dentro.getByRole('textbox')).toHaveValue('Cuida a su esposo, que no puede venir.')
    expect(dentro.getByRole('combobox')).toHaveDisplayValue('Ana Torres')
    expect(screen.queryByText('No se guardó la excepción')).not.toBeInTheDocument()
  })

  it('si el servidor no acepta los datos, lo dice en la ventana sin ofrecer reintentar', async () => {
    servidor.use(
      http.post(RUTA, () =>
        HttpResponse.json(
          { statusCode: 400, message: 'El usuario autorizador se encuentra inactivo' },
          { status: 400 },
        ),
      ),
    )
    const usuario = await turnoDeRosa()
    await abrirVentana(usuario)
    await diligenciar(usuario)
    await guardar(usuario)

    expect(await within(ventana()).findByRole('alert')).toHaveTextContent(
      'El usuario autorizador se encuentra inactivo',
    )
    expect(screen.queryByRole('button', { name: 'Reintentar' })).not.toBeInTheDocument()
  })

  it('si otra persona ya había registrado la del turno, lo avisa y muestra la que quedó', async () => {
    const usuario = await turnoDeRosa()
    await abrirVentana(usuario)
    await diligenciar(usuario)
    servidor.use(
      http.post(RUTA, () =>
        HttpResponse.json({ statusCode: 409, message: 'Ya existe' }, { status: 409 }),
      ),
    )
    await guardar(usuario)

    expect(await screen.findByText('Este turno ya tiene una excepción')).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Registrar excepción' })).not.toBeInTheDocument()
  })

  it('si el turno ya tiene una, muestra la tarjeta en vez del botón', async () => {
    await buscarTurno('Luz Dary', /Luz Dary Cardona Marín/)

    const tarjeta = await screen.findByRole('article', { name: 'Excepción registrada hoy' })
    expect(within(tarjeta).getByText('Mercado para llevar · 1 mercado')).toBeVisible()
    expect(screen.queryByRole('button', { name: 'Registrar excepción' })).not.toBeInTheDocument()
  })

  it('si no carga la lista de Coordinadoras, no deja guardar y permite reintentar', async () => {
    servidor.use(
      http.get(RUTA_AUTORIZADORES, () => HttpResponse.json({}, { status: 500 }), { once: true }),
    )
    const usuario = await turnoDeRosa()
    await usuario.click(await screen.findByRole('button', { name: 'Registrar excepción' }))

    const dentro = within(ventana())
    expect(await dentro.findByText('No cargó la lista de Coordinadoras')).toBeVisible()
    expect(dentro.getByRole('button', { name: 'Guardar excepción' })).toBeDisabled()
    await usuario.click(dentro.getByRole('button', { name: 'Reintentar' }))

    expect(await dentro.findByRole('option', { name: 'Ana Torres' })).toBeInTheDocument()
    expect(dentro.getByRole('button', { name: 'Guardar excepción' })).toBeEnabled()
  })

  it('sin Coordinadoras activas lo explica y no deja guardar', async () => {
    servidor.use(http.get(RUTA_AUTORIZADORES, () => HttpResponse.json([])))
    const usuario = await turnoDeRosa()
    await usuario.click(await screen.findByRole('button', { name: 'Registrar excepción' }))

    const dentro = within(ventana())
    expect(await dentro.findByText('No hay Coordinadoras activas')).toBeVisible()
    expect(dentro.getByRole('button', { name: 'Guardar excepción' })).toBeDisabled()
  })

  it('«Cancelar» cierra la ventana sin guardar', async () => {
    const usuario = await turnoDeRosa()
    await abrirVentana(usuario)
    await usuario.click(within(ventana()).getByRole('button', { name: 'Cancelar' }))

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
    expect(screen.getByRole('button', { name: 'Registrar excepción' })).toBeVisible()
  })
})
