import type { ErroresDeExcepcion } from './reglasDeExcepcion.ts'

/** Se intentó guardar una excepción a la que le falta un dato o lo tiene mal (HU-19). */
export class ExcepcionInvalida extends Error {
  readonly errores: ErroresDeExcepcion

  constructor(errores: ErroresDeExcepcion) {
    super(`Excepción inválida: ${Object.keys(errores).join(', ')}`)
    this.name = 'ExcepcionInvalida'
    this.errores = errores
  }
}
