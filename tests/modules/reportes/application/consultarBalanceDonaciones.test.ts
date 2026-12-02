import { describe, expect, it, vi } from 'vitest'
import { crearConsultarBalanceDonaciones } from '@/modules/reportes/application/consultarBalanceDonaciones.ts'
import type { BalanceDonacionesRepository } from '@/modules/reportes/application/ports/BalanceDonacionesRepository.ts'
import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'
import { PeriodoInvalido } from '@/modules/reportes/domain/PeriodoInvalido.ts'

const HOY = '2026-11-30'

const BALANCE: BalanceDonaciones = {
  periodo: '2026-11',
  alcance: 'COMEDOR',
  donacionesRecibidas: 2,
  kilosRecibidos: 40.5,
  usosRegistrados: 3,
  descartesRegistrados: 1,
  porUnidad: [{ unidad: 'KG', recibido: 40.5, usado: 12, descartado: 1 }],
}

function crearConsulta() {
  const repositorio: BalanceDonacionesRepository = {
    consultar: vi.fn().mockResolvedValue(BALANCE),
  }
  return {
    repositorio,
    consultar: crearConsultarBalanceDonaciones({ repositorio, hoy: () => HOY }),
  }
}

describe('consultarBalanceDonaciones', () => {
  it.each(['2026-11', '2025-12'])('pide al servidor el balance de %s', async (periodo) => {
    const { repositorio, consultar } = crearConsulta()
    const signal = new AbortController().signal

    await expect(consultar(periodo, signal)).resolves.toEqual(BALANCE)
    expect(repositorio.consultar).toHaveBeenCalledWith(periodo, signal)
  })

  it.each(['2026-12', '2026-13', '2026-1', ''])(
    'no pregunta por el período «%s»',
    async (periodo) => {
      const { repositorio, consultar } = crearConsulta()

      await expect(consultar(periodo)).rejects.toBeInstanceOf(PeriodoInvalido)
      expect(repositorio.consultar).not.toHaveBeenCalled()
    },
  )
})
