const MES = new Intl.DateTimeFormat('es-CO', { month: 'long', year: 'numeric', timeZone: 'UTC' })

export function nombreDelPeriodo(periodo: string): string {
  return MES.format(new Date(`${periodo}-01T00:00:00.000Z`))
}
