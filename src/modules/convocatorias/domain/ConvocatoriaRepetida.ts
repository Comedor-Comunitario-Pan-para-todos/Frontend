/** El servidor no publicó la convocatoria: ya hay una para esa fecha y esa franja. */
export class ConvocatoriaRepetida extends Error {
  constructor(causa?: unknown) {
    super('Ya hay una convocatoria para esa fecha y franja', { cause: causa })
    this.name = 'ConvocatoriaRepetida'
  }
}

export function esConvocatoriaRepetida(error: unknown): error is ConvocatoriaRepetida {
  return error instanceof ConvocatoriaRepetida
}
