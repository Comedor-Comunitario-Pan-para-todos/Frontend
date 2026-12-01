import type { TipoDeEquipo } from '@/modules/cadenaFrio/domain/tipoDeEquipo.ts'

export const NOMBRE_DE_TIPO: Record<TipoDeEquipo, string> = {
  NEVERA: 'Nevera',
  CONGELADOR: 'Congelador',
}

const GRADOS = new Intl.NumberFormat('es-CO', { maximumFractionDigits: 1 })

export function formatearTemperatura(grados: number): string {
  return `${GRADOS.format(grados)} °C`
}

const MINUTOS_POR_HORA = 60

export function formatearDuracion(minutos: number): string {
  const horas = Math.floor(minutos / MINUTOS_POR_HORA)
  const resto = minutos % MINUTOS_POR_HORA
  if (horas === 0) return `${resto} min`
  return resto === 0 ? `${horas} h` : `${horas} h ${resto} min`
}
