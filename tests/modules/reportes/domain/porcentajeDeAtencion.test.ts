import { describe, expect, it } from 'vitest'
import { porcentajeDeAtencion } from '@/modules/reportes/domain/porcentajeDeAtencion.ts'

describe('porcentajeDeAtencion', () => {
  it('es la parte de los turnos emitidos que se atendió, redondeada', () => {
    expect(porcentajeDeAtencion({ turnosEmitidos: 3, turnosAtendidos: 2 })).toBe(67)
    expect(porcentajeDeAtencion({ turnosEmitidos: 200, turnosAtendidos: 200 })).toBe(100)
    expect(porcentajeDeAtencion({ turnosEmitidos: 8, turnosAtendidos: 0 })).toBe(0)
  })

  it('sin turnos emitidos no hay porcentaje', () => {
    expect(porcentajeDeAtencion({ turnosEmitidos: 0, turnosAtendidos: 0 })).toBeNull()
  })
})
