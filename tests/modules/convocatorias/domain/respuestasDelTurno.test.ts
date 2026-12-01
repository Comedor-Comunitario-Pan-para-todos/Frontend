import { describe, expect, it } from 'vitest'
import {
  canceladas,
  confirmadas,
  respuestaA,
  turnosConfirmados,
} from '@/modules/convocatorias/domain/respuestasDelTurno.ts'
import {
  CONVOCATORIA_HOY,
  CONVOCATORIA_SABADO,
  DISPONIBILIDAD_CARLOS,
  DISPONIBILIDAD_ELENA,
  DISPONIBILIDAD_MARTA,
} from '../datosDePrueba.ts'

const RESPUESTAS = [DISPONIBILIDAD_ELENA, DISPONIBILIDAD_MARTA, DISPONIBILIDAD_CARLOS]

describe('confirmadas', () => {
  it('incluye a quien ya tiene tarea y respeta el orden en que confirmaron', () => {
    expect(confirmadas(RESPUESTAS)).toEqual([DISPONIBILIDAD_CARLOS, DISPONIBILIDAD_MARTA])
  })
})

describe('canceladas', () => {
  it('la última cancelación va primero', () => {
    const anterior = {
      ...DISPONIBILIDAD_ELENA,
      id: 'dis-otra',
      respondidaEn: '2026-11-30T10:00:00.000Z',
    }

    expect(canceladas([anterior, ...RESPUESTAS])).toEqual([DISPONIBILIDAD_ELENA, anterior])
  })
})

describe('respuestaA', () => {
  it('encuentra la respuesta a esa convocatoria', () => {
    expect(respuestaA([DISPONIBILIDAD_CARLOS], CONVOCATORIA_SABADO.id)).toBe(DISPONIBILIDAD_CARLOS)
    expect(respuestaA([DISPONIBILIDAD_CARLOS], CONVOCATORIA_HOY.id)).toBeNull()
  })
})

describe('turnosConfirmados', () => {
  it('deja solo las convocatorias que el voluntario confirmó', () => {
    const convocatorias = [CONVOCATORIA_HOY, CONVOCATORIA_SABADO]

    expect(turnosConfirmados(convocatorias, [DISPONIBILIDAD_CARLOS])).toEqual([CONVOCATORIA_SABADO])
  })

  it('no cuenta las que canceló', () => {
    expect(turnosConfirmados([CONVOCATORIA_SABADO], [DISPONIBILIDAD_ELENA])).toEqual([])
  })
})
