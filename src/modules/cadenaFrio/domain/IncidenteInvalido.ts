import type { ErroresDeIncidente } from './reglasDeIncidente.ts'

export class IncidenteInvalido extends Error {
  readonly errores: ErroresDeIncidente

  constructor(errores: ErroresDeIncidente) {
    super(`Incidente inválido: ${Object.keys(errores).join(', ')}`)
    this.name = 'IncidenteInvalido'
    this.errores = errores
  }
}
