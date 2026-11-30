import type {
  CambioDePlazos,
  PoliticaRetencion,
  RevisionDiaria,
} from '@/modules/retencion/domain/Retencion.ts'

export const CAMBIO: CambioDePlazos = {
  tipo: 'CAMBIO',
  id: 'cambio-1',
  registradoEn: '2026-11-14T14:20:00.000Z',
  operador: 'Lucía Rivera',
  anterior: null,
  vigente: { diasBasicos: 730, diasSensibles: 365 },
}

export const REVISION_DEL_27: RevisionDiaria = {
  tipo: 'REVISION',
  id: 'revision-27',
  registradoEn: '2026-11-27T07:00:00.000Z',
  basicosEnVerificacion: 5,
  sensiblesEnVerificacion: 11,
}

export const REVISION_DEL_28: RevisionDiaria = {
  ...REVISION_DEL_27,
  id: 'revision-28',
  registradoEn: '2026-11-28T07:00:00.000Z',
  basicosEnVerificacion: 6,
}

export const POLITICA: PoliticaRetencion = {
  diasBasicos: 730,
  diasSensibles: 365,
  actualizadaEn: CAMBIO.registradoEn,
  actualizadaPor: 'Lucía Rivera',
}
