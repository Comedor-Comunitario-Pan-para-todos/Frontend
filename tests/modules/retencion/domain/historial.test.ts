import { describe, expect, it } from 'vitest'
import {
  esAnteriorAlCambio,
  esFiltroDeHistorial,
  filtrarHistorial,
  FILTROS_DE_HISTORIAL,
  recientesPrimero,
  ultimaRevision,
} from '@/modules/retencion/domain/historial.ts'
import type {
  CambioDePlazos,
  PoliticaRetencion,
  RevisionDiaria,
} from '@/modules/retencion/domain/Retencion.ts'

const CAMBIO: CambioDePlazos = {
  tipo: 'CAMBIO',
  id: 'cambio-1',
  registradoEn: '2026-11-14T14:20:00.000Z',
  operador: 'Lucía Rivera',
  anterior: null,
  vigente: { diasBasicos: 730, diasSensibles: 365 },
}

const REVISION_DEL_27: RevisionDiaria = {
  tipo: 'REVISION',
  id: 'revision-27',
  registradoEn: '2026-11-27T07:00:00.000Z',
  basicosEnVerificacion: 5,
  sensiblesEnVerificacion: 11,
}

const REVISION_DEL_28: RevisionDiaria = {
  ...REVISION_DEL_27,
  id: 'revision-28',
  registradoEn: '2026-11-28T07:00:00.000Z',
  basicosEnVerificacion: 6,
}

const HISTORIAL = [REVISION_DEL_27, CAMBIO, REVISION_DEL_28]

const POLITICA: PoliticaRetencion = {
  diasBasicos: 730,
  diasSensibles: 365,
  actualizadaEn: CAMBIO.registradoEn,
  actualizadaPor: 'Lucía Rivera',
}

describe('recientesPrimero', () => {
  it('ordena por fecha sin cambiar la lista original', () => {
    const original = [...HISTORIAL]

    expect(recientesPrimero(HISTORIAL)).toEqual([REVISION_DEL_28, REVISION_DEL_27, CAMBIO])
    expect(HISTORIAL).toEqual(original)
  })

  it('compara el momento, no el texto de la fecha', () => {
    const enBogota = { ...REVISION_DEL_28, id: 'bogota', registradoEn: '2026-11-28T03:00:00-05:00' }

    expect(recientesPrimero([REVISION_DEL_28, enBogota])[0]).toBe(enBogota)
  })
})

describe('filtrarHistorial', () => {
  it('muestra todo, solo los cambios o solo las revisiones', () => {
    expect(filtrarHistorial(HISTORIAL, 'TODO')).toEqual(HISTORIAL)
    expect(filtrarHistorial(HISTORIAL, 'CAMBIOS')).toEqual([CAMBIO])
    expect(filtrarHistorial(HISTORIAL, 'REVISIONES')).toEqual([REVISION_DEL_27, REVISION_DEL_28])
  })
})

describe('esFiltroDeHistorial', () => {
  it('reconoce solo los filtros de la pantalla', () => {
    expect(FILTROS_DE_HISTORIAL.every(esFiltroDeHistorial)).toBe(true)
    expect(esFiltroDeHistorial('BORRADOS')).toBe(false)
  })
})

describe('ultimaRevision', () => {
  it('es la revisión más reciente, aunque el historial venga en otro orden', () => {
    expect(ultimaRevision({ politica: POLITICA, historial: HISTORIAL })).toBe(REVISION_DEL_28)
  })

  it('no hay si todavía no se ha hecho ninguna', () => {
    expect(ultimaRevision({ politica: POLITICA, historial: [CAMBIO] })).toBeNull()
  })
})

describe('esAnteriorAlCambio', () => {
  it('los conteos dejan de servir cuando los plazos cambian después de la revisión', () => {
    const cambiada = { ...POLITICA, actualizadaEn: '2026-11-28T15:15:00.000Z' }

    expect(esAnteriorAlCambio(REVISION_DEL_28, cambiada)).toBe(true)
    expect(esAnteriorAlCambio(REVISION_DEL_28, POLITICA)).toBe(false)
  })
})
