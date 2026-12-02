/** El servidor no guardó el puesto: el voluntario ya tenía uno en ese turno. */
export class PuestoYaAsignado extends Error {
  constructor(causa?: unknown) {
    super('El voluntario ya tiene puesto en ese turno', { cause: causa })
    this.name = 'PuestoYaAsignado'
  }
}

export function esPuestoYaAsignado(error: unknown): error is PuestoYaAsignado {
  return error instanceof PuestoYaAsignado
}
