import { esFechaCalendario } from '@/shared/domain/fechaCalendario.ts'

export type ErrorFechaRecepcion = 'vacia' | 'invalida' | 'futura'
export type ErrorFechaVencimiento = 'vacia' | 'invalida' | 'no-posterior-a-recepcion'

export interface FechasDeLote {
  readonly fechaRecepcion: string
  readonly fechaVencimiento: string
}

export interface ErroresDeFechas {
  readonly fechaRecepcion?: ErrorFechaRecepcion
  readonly fechaVencimiento?: ErrorFechaVencimiento
}

function errorDeRecepcion(fecha: string, hoy: string): ErrorFechaRecepcion | undefined {
  if (fecha === '') return 'vacia'
  if (!esFechaCalendario(fecha)) return 'invalida'
  if (fecha > hoy) return 'futura'
  return undefined
}

function errorDeVencimiento(
  vencimiento: string,
  recepcion: string,
): ErrorFechaVencimiento | undefined {
  if (vencimiento === '') return 'vacia'
  if (!esFechaCalendario(vencimiento)) return 'invalida'
  if (esFechaCalendario(recepcion) && vencimiento <= recepcion) return 'no-posterior-a-recepcion'
  return undefined
}

export function erroresDeFechas(
  { fechaRecepcion, fechaVencimiento }: FechasDeLote,
  hoy: string,
): ErroresDeFechas {
  const recepcion = errorDeRecepcion(fechaRecepcion, hoy)
  const vencimiento = errorDeVencimiento(fechaVencimiento, fechaRecepcion)

  return {
    ...(recepcion && { fechaRecepcion: recepcion }),
    ...(vencimiento && { fechaVencimiento: vencimiento }),
  }
}
