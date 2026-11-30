import type { ErroresDeDescarte } from './reglasDeDescarte.ts'

export class DescarteInvalido extends Error {
  readonly errores: ErroresDeDescarte

  constructor(errores: ErroresDeDescarte) {
    super(`Descarte inválido: ${Object.keys(errores).join(', ')}`)
    this.name = 'DescarteInvalido'
    this.errores = errores
  }
}
