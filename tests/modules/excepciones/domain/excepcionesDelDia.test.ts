import { describe, expect, it } from 'vitest'
import {
  excepcionDelTurno,
  recientesPrimero,
} from '@/modules/excepciones/domain/excepcionesDelDia.ts'
import { EXCEPCION_CARLOS, EXCEPCION_ROSA } from '../datosDePrueba.ts'

describe('recientesPrimero', () => {
  it('pone primero la última registrada sin cambiar la lista original', () => {
    const original = [EXCEPCION_CARLOS, EXCEPCION_ROSA]

    expect(recientesPrimero(original)).toEqual([EXCEPCION_ROSA, EXCEPCION_CARLOS])
    expect(original[0]).toBe(EXCEPCION_CARLOS)
  })
})

describe('excepcionDelTurno', () => {
  it('encuentra la que ya tiene el turno', () => {
    expect(excepcionDelTurno([EXCEPCION_CARLOS, EXCEPCION_ROSA], 'tur-rosa')).toBe(EXCEPCION_ROSA)
  })

  it('no hay si el turno todavía no tiene', () => {
    expect(excepcionDelTurno([EXCEPCION_CARLOS], 'tur-rosa')).toBeNull()
  })
})
