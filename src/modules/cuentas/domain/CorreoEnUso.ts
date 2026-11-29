export class CorreoEnUso extends Error {
  constructor(causa?: unknown) {
    super('Ya existe una cuenta con este correo', { cause: causa })
    this.name = 'CorreoEnUso'
  }
}

export function esCorreoEnUso(error: unknown): error is CorreoEnUso {
  return error instanceof CorreoEnUso
}
