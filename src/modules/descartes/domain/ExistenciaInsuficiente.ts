export class ExistenciaInsuficiente extends Error {
  constructor(causa?: unknown) {
    super('El lote ya no tiene la cantidad que se quiere descartar', { cause: causa })
    this.name = 'ExistenciaInsuficiente'
  }
}

export function esExistenciaInsuficiente(error: unknown): error is ExistenciaInsuficiente {
  return error instanceof ExistenciaInsuficiente
}
