const FECHA_CALENDARIO = /^(\d{4})-(\d{2})-(\d{2})$/

export function esFechaCalendario(texto: string): boolean {
  const partes = FECHA_CALENDARIO.exec(texto)
  if (!partes) return false

  const [anio, mes, dia] = partes.slice(1).map(Number) as [number, number, number]
  const fecha = new Date(Date.UTC(anio, mes - 1, dia))
  return (
    fecha.getUTCFullYear() === anio && fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia
  )
}
