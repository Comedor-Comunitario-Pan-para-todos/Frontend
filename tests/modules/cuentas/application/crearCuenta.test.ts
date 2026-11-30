import { describe, expect, it, vi } from 'vitest'
import { crearCrearCuenta } from '@/modules/cuentas/application/crearCuenta.ts'
import type { CuentasRepository } from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'

const CREADA: Cuenta = {
  id: 'c-9',
  email: 'rosa.prueba@comedor.test',
  nombreCompleto: 'Rosa Prueba',
  rol: 'VOLUNTARIO',
  activa: true,
  actualizadaEn: '2026-11-28T10:00:00.000Z',
}

function crearRepositorio(): CuentasRepository {
  return {
    consultar: vi.fn(),
    crear: vi.fn().mockResolvedValue(CREADA),
    editar: vi.fn(),
    desactivar: vi.fn(),
    activar: vi.fn(),
  }
}

describe('crearCuenta', () => {
  it('limpia el nombre y el correo antes de enviarlos', async () => {
    const repositorio = crearRepositorio()

    const cuenta = await crearCrearCuenta({ repositorio })({
      nombreCompleto: '  Rosa   Prueba ',
      email: ' Rosa.Prueba@Comedor.TEST ',
      rol: 'VOLUNTARIO',
      contrasenaTemporal: ' Temporal2026 ',
    })

    expect(repositorio.crear).toHaveBeenCalledWith({
      nombreCompleto: 'Rosa Prueba',
      email: 'rosa.prueba@comedor.test',
      rol: 'VOLUNTARIO',
      contrasenaTemporal: ' Temporal2026 ',
    })
    expect(cuenta).toEqual(CREADA)
  })
})
