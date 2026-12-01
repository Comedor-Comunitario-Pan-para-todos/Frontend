import { describe, expect, it, vi } from 'vitest'
import { crearConsultarReporteGestion } from '@/modules/reportes/application/consultarReporteGestion.ts'
import type { ReporteGestionRepository } from '@/modules/reportes/application/ports/ReporteGestionRepository.ts'
import { PeriodoInvalido } from '@/modules/reportes/domain/PeriodoInvalido.ts'
import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'

const HOY = '2026-11-30'

const REPORTE: ReporteGestion = {
  periodo: '2026-11',
  turnosEmitidos: 3,
  turnosAtendidos: 2,
  diasAtencion: 1,
  descartesRegistrados: 1,
  actasAutorizadas: 0,
  asistenciaDiaria: [{ fecha: '2026-11-28', turnosEmitidos: 3, turnosAtendidos: 2 }],
  descartesPorUnidad: [{ unidad: 'KG', cantidad: 4.25 }],
}

function crearConsulta() {
  const repositorio: ReporteGestionRepository = { consultar: vi.fn().mockResolvedValue(REPORTE) }
  return { repositorio, consultar: crearConsultarReporteGestion({ repositorio, hoy: () => HOY }) }
}

describe('consultarReporteGestion', () => {
  it.each(['2026-11', '2025-12'])('pide al servidor el reporte de %s', async (periodo) => {
    const { repositorio, consultar } = crearConsulta()
    const signal = new AbortController().signal

    await expect(consultar(periodo, signal)).resolves.toEqual(REPORTE)
    expect(repositorio.consultar).toHaveBeenCalledWith(periodo, signal)
  })

  it.each(['2026-12', '2026-13', '2026-1', ''])(
    'no pregunta por el período «%s»',
    async (periodo) => {
      const { repositorio, consultar } = crearConsulta()

      const resultado = consultar(periodo)

      await expect(resultado).rejects.toBeInstanceOf(PeriodoInvalido)
      await expect(resultado).rejects.toMatchObject({ periodo })
      expect(repositorio.consultar).not.toHaveBeenCalled()
    },
  )
})
