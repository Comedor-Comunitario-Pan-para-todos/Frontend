import { describe, expect, it, vi } from 'vitest'
import { crearEditarCuenta } from '@/modules/cuentas/application/editarCuenta.ts'
import type { CuentasRepository } from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'

const ANA: Cuenta = {
  id: 'c-1',
  email: 'ana.torres@comedor.test',
  nombreCompleto: 'Ana Torres',
  rol: 'COORDINADORA',
  activa: true,
  actualizadaEn: '2026-11-20T14:30:00.000Z',
}

const EDITADA: Cuenta = { ...ANA, rol: 'VOLUNTARIO' }

function crearRepositorio(): CuentasRepository {
  return {
    consultar: vi.fn(),
    crear: vi.fn(),
    editar: vi.fn().mockResolvedValue(EDITADA),
    desactivar: vi.fn(),
    activar: vi.fn(),
  }
}

const DATOS_DE_ANA = { nombreCompleto: ANA.nombreCompleto, email: ANA.email, rol: ANA.rol }

describe('editarCuenta', () => {
  it('envía solo lo que cambió y devuelve la cuenta editada', async () => {
    const repositorio = crearRepositorio()

    const cuenta = await crearEditarCuenta({ repositorio })(ANA, {
      ...DATOS_DE_ANA,
      rol: 'VOLUNTARIO',
    })

    expect(repositorio.editar).toHaveBeenCalledWith('c-1', { rol: 'VOLUNTARIO' })
    expect(cuenta).toEqual(EDITADA)
  })

  it('limpia el nombre y el correo antes de compararlos', async () => {
    const repositorio = crearRepositorio()

    await crearEditarCuenta({ repositorio })(ANA, {
      ...DATOS_DE_ANA,
      nombreCompleto: '  Ana   María Torres ',
      email: ' ANA.TORRES@comedor.test ',
    })

    expect(repositorio.editar).toHaveBeenCalledWith('c-1', { nombreCompleto: 'Ana María Torres' })
  })

  it('si nada cambió no consulta al servidor', async () => {
    const repositorio = crearRepositorio()

    const cuenta = await crearEditarCuenta({ repositorio })(ANA, { ...DATOS_DE_ANA })

    expect(repositorio.editar).not.toHaveBeenCalled()
    expect(cuenta).toBe(ANA)
  })
})
