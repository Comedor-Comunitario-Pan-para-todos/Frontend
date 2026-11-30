import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { handlers } from '@/mocks/handlers.ts'
import { servidor } from '../mocks/servidor.ts'
import { iniciarSesionDePrueba, renderizarApp as renderizarEn } from './renderizarApp.tsx'

const DONANTE = 'mock-token.mock-4'

const fallos = vi.hoisted(() => ({ falloEnMenu: false }))

vi.mock('@/app/paginas/PaginaProximamente.tsx', () => ({
  PaginaProximamente: ({ modulo }: { readonly modulo: string }) => {
    if (modulo === 'Aportes') throw new Error('Fallo de prueba')
    return <h1>{modulo}</h1>
  },
}))

vi.mock('@/app/layout/NavegacionPrincipal.tsx', async (original) => {
  const modulo = await original<typeof import('@/app/layout/NavegacionPrincipal.tsx')>()
  return {
    NavegacionPrincipal: (props: Parameters<typeof modulo.NavegacionPrincipal>[0]) => {
      if (fallos.falloEnMenu) throw new Error('Fallo de prueba')
      return <modulo.NavegacionPrincipal {...props} />
    },
  }
})

describe('errores de ruta', () => {
  beforeEach(() => {
    localStorage.clear()
    servidor.use(...handlers)
    iniciarSesionDePrueba()
    fallos.falloEnMenu = false
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('si falla una pantalla conserva el menú y permite salir a otro módulo', async () => {
    iniciarSesionDePrueba(DONANTE)
    renderizarEn('/aportes')

    expect(
      await screen.findByRole('heading', { name: 'No pudimos mostrar esta pantalla' }),
    ).toBeInTheDocument()

    await userEvent.click(screen.getByRole('link', { name: 'Inicio' }))

    expect(await screen.findByRole('heading', { name: 'Inicio' })).toBeInTheDocument()
  })

  it('si falla el layout muestra el error sin menú', async () => {
    fallos.falloEnMenu = true

    renderizarEn('/')

    expect(
      await screen.findByRole('heading', { name: 'No pudimos mostrar esta pantalla' }),
    ).toBeInTheDocument()
    expect(screen.queryByRole('navigation')).not.toBeInTheDocument()
  })
})
