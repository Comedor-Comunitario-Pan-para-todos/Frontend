export class CodigoDeLoteEnUso extends Error {
  constructor(causa?: unknown) {
    super('Ya existe un lote con este código', { cause: causa })
    this.name = 'CodigoDeLoteEnUso'
  }
}

export function esCodigoDeLoteEnUso(error: unknown): error is CodigoDeLoteEnUso {
  return error instanceof CodigoDeLoteEnUso
}
