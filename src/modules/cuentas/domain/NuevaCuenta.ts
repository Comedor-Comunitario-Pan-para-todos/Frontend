import type { DatosDeCuenta } from './DatosDeCuenta.ts'

export interface NuevaCuenta extends DatosDeCuenta {
  readonly contrasenaTemporal: string
}
