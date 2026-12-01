import type { AsistenciaDiaria } from '@/modules/reportes/domain/ReporteGestion.ts'

const DIA = new Intl.DateTimeFormat('es-CO', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
})

function fechaUTC(fecha: string): Date {
  return new Date(`${fecha}T00:00:00.000Z`)
}

export function numeroDelDia(fecha: string): string {
  return String(fechaUTC(fecha).getUTCDate())
}

export function nombreDelDia(fecha: string): string {
  return DIA.format(fechaUTC(fecha))
}

export function resumenDelDia({ turnosAtendidos, turnosEmitidos }: AsistenciaDiaria): string {
  const raciones = turnosAtendidos === 1 ? '1 ración' : `${turnosAtendidos} raciones`
  const turnos = turnosEmitidos === 1 ? '1 turno' : `${turnosEmitidos} turnos`
  return `${raciones} de ${turnos}`
}
