import { describe, expect, it } from 'vitest'
import { PlazosInvalidos } from '@/modules/retencion/domain/PlazosInvalidos.ts'
import {
  sensiblesDuranMas,
  sonIguales,
  sonPlazosValidos,
} from '@/modules/retencion/domain/PlazosRetencion.ts'

const PLAZOS = { diasBasicos: 730, diasSensibles: 365 }

describe('sonPlazosValidos', () => {
  it('acepta plazos distintos para los datos básicos y los sensibles', () => {
    expect(sonPlazosValidos(PLAZOS)).toBe(true)
  })

  it('con uno solo que esté mal ya no son válidos', () => {
    expect(sonPlazosValidos({ ...PLAZOS, diasBasicos: 0 })).toBe(false)
    expect(sonPlazosValidos({ ...PLAZOS, diasSensibles: 36_501 })).toBe(false)
  })
})

describe('sensiblesDuranMas', () => {
  it('solo avisa si los sensibles se guardan más tiempo que los básicos', () => {
    expect(sensiblesDuranMas({ diasBasicos: 365, diasSensibles: 540 })).toBe(true)
    expect(sensiblesDuranMas({ diasBasicos: 365, diasSensibles: 365 })).toBe(false)
    expect(sensiblesDuranMas(PLAZOS)).toBe(false)
  })
})

describe('sonIguales', () => {
  it('compara los dos plazos', () => {
    expect(sonIguales(PLAZOS, { ...PLAZOS })).toBe(true)
    expect(sonIguales(PLAZOS, { ...PLAZOS, diasBasicos: 365 })).toBe(false)
    expect(sonIguales(PLAZOS, { ...PLAZOS, diasSensibles: 30 })).toBe(false)
  })
})

describe('PlazosInvalidos', () => {
  it('guarda los plazos que se rechazaron', () => {
    const error = new PlazosInvalidos({ diasBasicos: 0, diasSensibles: 365 })

    expect(error).toBeInstanceOf(Error)
    expect(error.name).toBe('PlazosInvalidos')
    expect(error.plazos).toEqual({ diasBasicos: 0, diasSensibles: 365 })
    expect(error.message).toBe('Plazos inválidos: 0 y 365 días')
  })
})
