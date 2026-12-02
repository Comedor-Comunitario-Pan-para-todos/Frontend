import { CookingPot, DoorOpen, Droplets, Utensils, type LucideIcon } from 'lucide-react'
import type { Puesto } from '@/modules/convocatorias/domain/Puesto.ts'

interface DatosDePuesto {
  /** Cómo lo dicen en el comedor: «Puerta». */
  readonly nombre: string
  /** Qué se hace en ese puesto. */
  readonly descripcion: string
  readonly Icono: LucideIcon
}

export const DATOS_DE_PUESTO: Record<Puesto, DatosDePuesto> = {
  CONTROL_REJA: { nombre: 'Puerta', descripcion: 'Control de la reja', Icono: DoorOpen },
  COCINA_PESAJE: { nombre: 'Cocina', descripcion: 'Preparación y pesaje', Icono: CookingPot },
  SERVIR_SALON: { nombre: 'Servido', descripcion: 'Atención en el salón', Icono: Utensils },
  LAVADO_MENAJE: { nombre: 'Lavado', descripcion: 'Menaje y ollas', Icono: Droplets },
}

/** «Lavado · Menaje y ollas». */
export function textoDePuesto(puesto: Puesto): string {
  const { nombre, descripcion } = DATOS_DE_PUESTO[puesto]
  return `${nombre} · ${descripcion}`
}

/** «Faltan 2 por asignar puesto». */
export function textoDeSinPuesto(cuantos: number): string {
  return cuantos === 1 ? 'Falta 1 por asignar puesto' : `Faltan ${cuantos} por asignar puesto`
}
