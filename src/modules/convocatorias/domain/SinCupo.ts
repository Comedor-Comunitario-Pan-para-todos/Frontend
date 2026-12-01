/** El servidor no confirmó el turno: ya no recibe más voluntarios (HU-15). */
export class SinCupo extends Error {
  constructor(causa?: unknown) {
    super('El turno ya no tiene cupo', { cause: causa })
    this.name = 'SinCupo'
  }
}

export function esSinCupo(error: unknown): error is SinCupo {
  return error instanceof SinCupo
}
