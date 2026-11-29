import type { PlazosRetencion } from './PlazosRetencion.ts'

/** Se intentó guardar un plazo que no es un número entero de días dentro del límite. */
export class PlazosInvalidos extends Error {
  readonly plazos: PlazosRetencion

  constructor(plazos: PlazosRetencion) {
    super(`Plazos inválidos: ${plazos.diasBasicos} y ${plazos.diasSensibles} días`)
    this.name = 'PlazosInvalidos'
    this.plazos = plazos
  }
}
