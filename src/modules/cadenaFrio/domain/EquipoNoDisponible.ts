export class EquipoNoDisponible extends Error {
  constructor(causa?: unknown) {
    super('El equipo de refrigeración no existe o está inactivo', { cause: causa })
    this.name = 'EquipoNoDisponible'
  }
}

export function esEquipoNoDisponible(error: unknown): error is EquipoNoDisponible {
  return error instanceof EquipoNoDisponible
}
