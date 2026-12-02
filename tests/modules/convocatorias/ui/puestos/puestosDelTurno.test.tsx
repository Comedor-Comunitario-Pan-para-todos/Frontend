import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { reiniciarConvocatoriasMock } from '@/mocks/convocatorias.ts'
import { handlers } from '@/mocks/handlers.ts'
import { iniciarSesionDePrueba, renderizarApp } from '../../../../app/renderizarApp.tsx'
import { servidor } from '../../../../mocks/servidor.ts'

const API_ASIGNACIONES = '*/api/voluntariado/asignaciones'

type Usuario = ReturnType<typeof userEvent.setup>

/** Abre el detalle del turno cuya tarjeta dice esos cupos. */
async function abrirTurno(usuario: Usuario, cupos: RegExp) {
  iniciarSesionDePrueba()
  renderizarApp('/convocatorias')
  await usuario.click(await screen.findByRole('link', { name: cupos }))
  return within(await screen.findByRole('region', { name: /^Confirmaron/ }))
}

/** El turno de dentro de 4 días: Carlos en la puerta, Silvio en el salón, Marta y Ernesto sin. */
const TURNO_CON_FALTANTES = /4 de 6 cupos/
/** El de hoy en la mañana: Silvio en lavado y Carlos sin puesto. */
const TURNO_DE_HOY = /2 de 3 cupos/

function fila(nombre: string) {
  const item = screen.getByText(nombre).closest('li')
  if (!item) throw new Error(`No hay una fila de ${nombre}`)
  return within(item)
}

async function abrirAsignacion(usuario: Usuario, nombre: string) {
  await usuario.click(await screen.findByRole('button', { name: `Asignar puesto a ${nombre}` }))
  return within(await screen.findByRole('dialog', { name: `Puesto de ${nombre}` }))
}

describe('puestos del turno (Coordinadora)', () => {
  beforeEach(() => {
    localStorage.clear()
    reiniciarConvocatoriasMock()
    servidor.use(...handlers)
  })

  it('muestra el puesto de cada uno, resalta a quien no tiene y avisa cuántos faltan', async () => {
    const usuario = userEvent.setup()
    await abrirTurno(usuario, TURNO_CON_FALTANTES)

    expect(await screen.findByText('Faltan 2 por asignar puesto')).toBeVisible()
    expect(fila('Carlos Restrepo').getByText('Puerta')).toBeVisible()
    expect(fila('Carlos Restrepo').queryByRole('button')).not.toBeInTheDocument()
    expect(fila('Marta Gómez').getByText('Sin puesto')).toBeVisible()
    expect(fila('Marta Gómez').getByRole('button', { name: /Asignar/ })).toBeVisible()
    // Luz canceló: aunque el servidor le guarde el puesto, no se muestra.
    const cancelaron = within(screen.getByRole('region', { name: /^Cancelaron/ }))
    expect(cancelaron.queryByText('Lavado')).not.toBeInTheDocument()
    expect(cancelaron.queryByText('Sin puesto')).not.toBeInTheDocument()
  })

  it('asigna el puesto elegido y la lista queda al día', async () => {
    const usuario = userEvent.setup()
    const enviados = vi.fn()
    servidor.use(
      http.post(API_ASIGNACIONES, async ({ request }) => {
        enviados(await request.clone().json())
        return undefined
      }),
    )
    await abrirTurno(usuario, TURNO_DE_HOY)
    const hoja = await abrirAsignacion(usuario, 'Carlos Restrepo')
    expect(hoja.getByText('Después no se puede cambiar el puesto.')).toBeVisible()

    await usuario.click(hoja.getByRole('radio', { name: /Puerta/ }))
    await usuario.click(hoja.getByRole('button', { name: 'Asignar puerta' }))

    expect(await screen.findByText('Puesto asignado')).toBeVisible()
    expect(screen.getByText(/Carlos Restrepo: puerta, el /)).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(enviados).toHaveBeenCalledExactlyOnceWith(
      expect.objectContaining({ estacionTrabajo: 'CONTROL_REJA' }),
    )
    expect(await screen.findByText('Todos tienen puesto')).toBeVisible()
    expect(fila('Carlos Restrepo').getByText('Puerta')).toBeVisible()
  })

  it('sin elegir puesto no guarda', async () => {
    const usuario = userEvent.setup()
    const enviados = vi.fn()
    servidor.use(http.post(API_ASIGNACIONES, () => enviados()))
    await abrirTurno(usuario, TURNO_DE_HOY)
    const hoja = await abrirAsignacion(usuario, 'Carlos Restrepo')

    await usuario.click(hoja.getByRole('button', { name: 'Asignar puesto' }))

    expect(await hoja.findByText('Elija el puesto de Carlos.')).toBeVisible()
    expect(enviados).not.toHaveBeenCalled()
  })

  it('«Cancelar» cierra la ventana sin asignar', async () => {
    const usuario = userEvent.setup()
    await abrirTurno(usuario, TURNO_DE_HOY)
    const hoja = await abrirAsignacion(usuario, 'Carlos Restrepo')
    await usuario.click(hoja.getByRole('radio', { name: /Lavado/ }))

    await usuario.click(hoja.getByRole('button', { name: 'Cancelar' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(fila('Carlos Restrepo').getByText('Sin puesto')).toBeVisible()
  })

  it('si otra persona le dio puesto primero, lo avisa y muestra el que quedó', async () => {
    const usuario = userEvent.setup()
    await abrirTurno(usuario, TURNO_CON_FALTANTES)
    const hoja = await abrirAsignacion(usuario, 'Marta Gómez')
    await usuario.click(hoja.getByRole('radio', { name: /Lavado/ }))

    await usuario.click(hoja.getByRole('button', { name: 'Asignar lavado' }))

    expect(await screen.findByText('Marta Gómez ya tenía puesto')).toBeVisible()
    expect(await screen.findByText(/Le asignaron cocina desde otro teléfono/)).toBeVisible()
    expect(fila('Marta Gómez').getByText('Cocina')).toBeVisible()
    expect(screen.queryByText('No se asignó el puesto')).not.toBeInTheDocument()
  })

  it('si falla al guardar no asigna y se puede reintentar', async () => {
    const usuario = userEvent.setup()
    await abrirTurno(usuario, TURNO_CON_FALTANTES)
    const hoja = await abrirAsignacion(usuario, 'Ernesto Morales')
    await usuario.click(hoja.getByRole('radio', { name: /Servido/ }))
    await usuario.click(hoja.getByRole('button', { name: 'Asignar servido' }))
    expect(await screen.findByText('No se asignó el puesto')).toBeVisible()
    expect(fila('Ernesto Morales').getByText('Sin puesto')).toBeVisible()

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Puesto asignado')).toBeVisible()
    expect(await screen.findByText('Falta 1 por asignar puesto')).toBeVisible()
  })

  it('si los puestos no cargan se ve quién confirmó y se puede reintentar', async () => {
    const usuario = userEvent.setup()
    servidor.use(http.get(API_ASIGNACIONES, () => HttpResponse.error(), { once: true }))
    const confirmaron = await abrirTurno(usuario, TURNO_CON_FALTANTES)

    expect(await screen.findByText('No se pudieron cargar los puestos')).toBeVisible()
    expect(confirmaron.getByText('Marta Gómez')).toBeVisible()
    expect(confirmaron.queryByText('Sin puesto')).not.toBeInTheDocument()
    expect(confirmaron.queryByRole('button')).not.toBeInTheDocument()

    await usuario.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Faltan 2 por asignar puesto')).toBeVisible()
  })
})
