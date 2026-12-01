export interface ReporteDeIncidente {
  readonly idEquipo: string
  readonly temperatura: number
  readonly minutos: number
  readonly insumosAfectados: readonly string[]
  readonly accionCorrectiva: string
}
