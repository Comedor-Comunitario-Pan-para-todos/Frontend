export class PeriodoInvalido extends Error {
  readonly periodo: string

  constructor(periodo: string) {
    super(`Período de gestión inválido: ${periodo}`)
    this.name = 'PeriodoInvalido'
    this.periodo = periodo
  }
}
