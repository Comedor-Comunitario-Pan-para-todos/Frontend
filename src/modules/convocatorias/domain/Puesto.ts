/**
 * Puestos de trabajo en un turno (RF-14). El SRS nombra puerta, lavado y servido; `HU.md`, el MER
 * y el backend agregan la cocina.
 */
export const PUESTOS = ['CONTROL_REJA', 'COCINA_PESAJE', 'SERVIR_SALON', 'LAVADO_MENAJE'] as const

export type Puesto = (typeof PUESTOS)[number]

export function esPuesto(valor: string): valor is Puesto {
  return (PUESTOS as readonly string[]).includes(valor)
}
