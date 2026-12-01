import type { ErrorDeMotivo } from './motivoDeCancelacion.ts'

/** Se intentó cancelar un turno sin decir por qué, o con un motivo que no cabe. */
export class MotivoInvalido extends Error {
  readonly error: ErrorDeMotivo

  constructor(error: ErrorDeMotivo) {
    super(`Motivo de cancelación inválido: ${error}`)
    this.name = 'MotivoInvalido'
    this.error = error
  }
}
