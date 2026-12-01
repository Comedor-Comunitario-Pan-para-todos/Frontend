const PERIODO = /^[1-9]\d{3}-(0[1-9]|1[0-2])$/

export function esPeriodo(texto: string): boolean {
  return PERIODO.test(texto)
}

export function periodoDe(fecha: string): string {
  return fecha.slice(0, 7)
}

function moverMeses(periodo: string, meses: number): string {
  const [anio = 0, mes = 1] = periodo.split('-').map(Number)
  const total = anio * 12 + (mes - 1) + meses
  return `${Math.floor(total / 12)}-${String((total % 12) + 1).padStart(2, '0')}`
}

export function periodoAnterior(periodo: string): string {
  return moverMeses(periodo, -1)
}

export function periodoSiguiente(periodo: string): string {
  return moverMeses(periodo, 1)
}

export function periodosRecientes(hoy: string, cantidad: number): string[] {
  return Array.from({ length: cantidad }, (_, atras) => moverMeses(periodoDe(hoy), -atras))
}

export function hayPeriodoSiguiente(periodo: string, hoy: string): boolean {
  return periodoSiguiente(periodo) <= periodoDe(hoy)
}
