const MILISEGUNDOS_POR_DIA = 86_400_000

export const DIAS_CRITICOS = 3
export const DIAS_DE_ALERTA = 15

export type NivelDeVencimiento = 'vencido' | 'critico' | 'proximo' | 'seguro'

function aDiaUtc(fecha: string): number {
  const [anio, mes, dia] = fecha.split('-').map(Number) as [number, number, number]
  return Date.UTC(anio, mes - 1, dia)
}

export function diasParaVencer(fechaVencimiento: string, hoy: string): number {
  return Math.round((aDiaUtc(fechaVencimiento) - aDiaUtc(hoy)) / MILISEGUNDOS_POR_DIA)
}

export function nivelDeVencimiento(fechaVencimiento: string, hoy: string): NivelDeVencimiento {
  const dias = diasParaVencer(fechaVencimiento, hoy)
  if (dias < 0) return 'vencido'
  if (dias <= DIAS_CRITICOS) return 'critico'
  if (dias <= DIAS_DE_ALERTA) return 'proximo'
  return 'seguro'
}
