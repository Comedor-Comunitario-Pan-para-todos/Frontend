/** El servidor no guardó la excepción porque el turno ya tenía una: se permite una por turno. */
export class TurnoConExcepcion extends Error {
  constructor(causa?: unknown) {
    super('El turno ya tiene una excepción registrada', { cause: causa })
    this.name = 'TurnoConExcepcion'
  }
}

export function esTurnoConExcepcion(error: unknown): error is TurnoConExcepcion {
  return error instanceof TurnoConExcepcion
}
