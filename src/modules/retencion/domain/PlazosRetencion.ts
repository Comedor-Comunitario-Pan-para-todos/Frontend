import { esPlazoEnDiasValido } from './plazo.ts'

/** Cuánto se guardan los datos de una persona desde su última actividad, en días (RF-22, HU-23). */
export interface PlazosRetencion {
  /** Nombre, fecha de nacimiento y barrio. */
  readonly diasBasicos: number
  /** Documento, teléfono y clasificación del Sisbén. */
  readonly diasSensibles: number
}

export function sonPlazosValidos({ diasBasicos, diasSensibles }: PlazosRetencion): boolean {
  return esPlazoEnDiasValido(diasBasicos) && esPlazoEnDiasValido(diasSensibles)
}

/** No está prohibido, pero se avisa: lo usual es guardar menos tiempo lo más delicado. */
export function sensiblesDuranMas({ diasBasicos, diasSensibles }: PlazosRetencion): boolean {
  return diasSensibles > diasBasicos
}

export function sonIguales(unos: PlazosRetencion, otros: PlazosRetencion): boolean {
  return unos.diasBasicos === otros.diasBasicos && unos.diasSensibles === otros.diasSensibles
}
