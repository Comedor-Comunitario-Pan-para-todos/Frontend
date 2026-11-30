import { describe, expect, it, vi } from 'vitest'
import { crearCambiarEstadoCuenta } from '@/modules/cuentas/application/cambiarEstadoCuenta.ts'
import type { CuentasRepository } from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'

const ANA: Cuenta = {
  id: 'c-1',
  email: 'ana.torres@comedor.test',
  nombreCompleto: 'Ana Torres',
  rol: 'VOLUNTARIO',
  activa: true,
  actualizadaEn: '2026-11-20T14:30:00.000Z',
}

function crearRepositorio(): CuentasRepository {
  return {
    consultar: vi.fn(),
    crear: vi.fn(),
    editar: vi.fn(),
    desactivar: vi.fn().mockResolvedValue({ ...ANA, activa: false }),
    activar: vi.fn().mockResolvedValue(ANA),
  }
}

describe('cambiarEstadoCuenta', () => {
  it('desactiva la cuenta y devuelve cómo quedó', async () => {
    const repositorio = crearRepositorio()

    const cuenta = await crearCambiarEstadoCuenta({ repositorio })('c-1', false)

    expect(repositorio.desactivar).toHaveBeenCalledWith('c-1')
    expect(repositorio.activar).not.toHaveBeenCalled()
    expect(cuenta.activa).toBe(false)
  })

  it('reactiva la cuenta', async () => {
    const repositorio = crearRepositorio()

    const cuenta = await crearCambiarEstadoCuenta({ repositorio })('c-1', true)

    expect(repositorio.activar).toHaveBeenCalledWith('c-1')
    expect(repositorio.desactivar).not.toHaveBeenCalled()
    expect(cuenta.activa).toBe(true)
  })
})
