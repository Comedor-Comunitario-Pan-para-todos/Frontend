import type { ErroresDeConvocatoria } from './reglasDeConvocatoria.ts'

/** Se intentó publicar una convocatoria a la que le falta un dato o lo tiene mal (HU-14). */
export class ConvocatoriaInvalida extends Error {
  readonly errores: ErroresDeConvocatoria

  constructor(errores: ErroresDeConvocatoria) {
    super(`Convocatoria inválida: ${Object.keys(errores).join(', ')}`)
    this.name = 'ConvocatoriaInvalida'
    this.errores = errores
  }
}
