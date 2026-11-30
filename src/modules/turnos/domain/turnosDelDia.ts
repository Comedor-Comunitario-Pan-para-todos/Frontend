import type { Turno } from './Turno.ts'

/** El último turno entregado va primero: es el que la persona en la reja acaba de dar. */
export function recientesPrimero(turnos: readonly Turno[]): Turno[] {
  return [...turnos].sort((a, b) => b.numero - a.numero)
}

/** El turno que la persona ya recibió hoy, si lo tiene (HU-27: solo uno por día). */
export function turnoDeLaPersona(turnos: readonly Turno[], idBeneficiario: string): Turno | null {
  return turnos.find((turno) => turno.beneficiario.id === idBeneficiario) ?? null
}
