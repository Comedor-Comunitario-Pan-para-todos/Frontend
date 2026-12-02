import type { UnidadDeMedida } from '@/modules/inventario/domain/unidadDeMedida.ts'

/**
 * De quién es el balance (RF-17, HU-21): el del comedor completo lo ven la Coordinadora y el
 * Presidente de la JAC; el Donante solo ve lo que entregó él.
 */
export type AlcanceBalance = 'COMEDOR' | 'DONANTE'

export interface BalancePorUnidad {
  readonly unidad: UnidadDeMedida
  readonly recibido: number
  readonly usado: number
  readonly descartado: number
}

export interface BalanceDonaciones {
  readonly periodo: string
  readonly alcance: AlcanceBalance
  readonly donacionesRecibidas: number
  readonly kilosRecibidos: number
  readonly usosRegistrados: number
  readonly descartesRegistrados: number
  readonly porUnidad: readonly BalancePorUnidad[]
}
