import { describe, expect, it } from 'vitest'
import { aCampos, aPlazos, esquemaPlazos } from '@/modules/retencion/ui/cambiar/esquemaPlazos.ts'

describe('aCampos', () => {
  it('empieza con los plazos vigentes, en la unidad que da exacto', () => {
    expect(aCampos({ diasBasicos: 730, diasSensibles: 45 })).toEqual({
      basicos: { cantidad: '2', unidad: 'ANIOS' },
      sensibles: { cantidad: '45', unidad: 'DIAS' },
    })
  })

  it('la primera vez empieza vacío y en años', () => {
    expect(aCampos(null)).toEqual({
      basicos: { cantidad: '', unidad: 'ANIOS' },
      sensibles: { cantidad: '', unidad: 'ANIOS' },
    })
  })
})

describe('aPlazos', () => {
  it('pasa los dos plazos a días', () => {
    expect(
      aPlazos({
        basicos: { cantidad: ' 3 ', unidad: 'ANIOS' },
        sensibles: { cantidad: '18', unidad: 'MESES' },
      }),
    ).toEqual({ diasBasicos: 1095, diasSensibles: 540 })
  })

  it('no hay plazos mientras algún campo tenga errores', () => {
    expect(aPlazos(aCampos(null))).toBeNull()
  })
})

describe('esquemaPlazos', () => {
  it.each([
    ['', 'Escriba cuánto tiempo se guardan.'],
    ['0', 'Escriba un número entero mayor que cero.'],
    ['dos', 'Escriba un número entero mayor que cero.'],
    ['101', 'El plazo no puede pasar de 100 años.'],
  ])('«%s» años: %s', (cantidad, mensaje) => {
    const resultado = esquemaPlazos.safeParse({
      basicos: { cantidad, unidad: 'ANIOS' },
      sensibles: { cantidad: '1', unidad: 'ANIOS' },
    })

    expect(resultado.error?.issues).toMatchObject([
      { path: ['basicos', 'cantidad'], message: mensaje },
    ])
  })
})
