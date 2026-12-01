import { describe, expect, it } from 'vitest'
import { agruparPorDia, proximas } from '@/modules/convocatorias/domain/convocatoriasPorDia.ts'
import {
  CONVOCATORIA_HOY,
  CONVOCATORIA_SABADO,
  CONVOCATORIA_SABADO_MEDIODIA,
  HOY,
} from '../datosDePrueba.ts'

describe('proximas', () => {
  it('ordena por día y hora sin cambiar la lista original', () => {
    const original = [CONVOCATORIA_SABADO_MEDIODIA, CONVOCATORIA_SABADO, CONVOCATORIA_HOY]

    expect(proximas(original, HOY)).toEqual([
      CONVOCATORIA_HOY,
      CONVOCATORIA_SABADO,
      CONVOCATORIA_SABADO_MEDIODIA,
    ])
    expect(original[0]).toBe(CONVOCATORIA_SABADO_MEDIODIA)
  })

  it('deja por fuera las de días pasados y las canceladas', () => {
    const ayer = { ...CONVOCATORIA_HOY, fecha: '2026-11-30' }
    const cancelada = { ...CONVOCATORIA_SABADO, estado: 'CANCELADA' as const }

    expect(proximas([ayer, cancelada, CONVOCATORIA_HOY], HOY)).toEqual([CONVOCATORIA_HOY])
  })
})

describe('agruparPorDia', () => {
  it('reúne las del mismo día', () => {
    const lista = [CONVOCATORIA_HOY, CONVOCATORIA_SABADO, CONVOCATORIA_SABADO_MEDIODIA]

    expect(agruparPorDia(lista)).toEqual([
      { fecha: HOY, convocatorias: [CONVOCATORIA_HOY] },
      {
        fecha: '2026-12-05',
        convocatorias: [CONVOCATORIA_SABADO, CONVOCATORIA_SABADO_MEDIODIA],
      },
    ])
  })

  it('sin convocatorias no hay días', () => {
    expect(agruparPorDia([])).toEqual([])
  })
})
