import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import type { IncidenteDeFrio } from '@/modules/cadenaFrio/domain/IncidenteDeFrio.ts'
import type { ReporteDeIncidente } from '@/modules/cadenaFrio/domain/ReporteDeIncidente.ts'

export const NEVERA_COCINA: EquipoDeFrio = {
  id: 'eq-nevera',
  nombre: 'Nevera de la cocina',
  tipo: 'NEVERA',
  activo: true,
}

export const CONGELADOR: EquipoDeFrio = {
  id: 'eq-congelador',
  nombre: 'Congelador horizontal',
  tipo: 'CONGELADOR',
  activo: true,
}

export const NEVERA_VIEJA: EquipoDeFrio = {
  id: 'eq-vieja',
  nombre: 'Atlas de la bodega',
  tipo: 'NEVERA',
  activo: false,
}

export const REPORTE_NEVERA: ReporteDeIncidente = {
  idEquipo: NEVERA_COCINA.id,
  temperatura: 12.5,
  minutos: 90,
  insumosAfectados: ['Leche entera', 'Queso campesino'],
  accionCorrectiva: 'Se pasó todo al congelador.',
}

export const INCIDENTE_NEVERA: IncidenteDeFrio = {
  ...REPORTE_NEVERA,
  id: 'inc-1',
  registradoEn: '2026-12-01T14:30:00.000Z',
}
