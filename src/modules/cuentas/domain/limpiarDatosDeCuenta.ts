import type { DatosDeCuenta } from './DatosDeCuenta.ts'

export function limpiarDatosDeCuenta<T extends DatosDeCuenta>(datos: T): T {
  return {
    ...datos,
    nombreCompleto: datos.nombreCompleto.replace(/\s+/g, ' ').trim(),
    email: datos.email.trim().toLowerCase(),
  }
}
