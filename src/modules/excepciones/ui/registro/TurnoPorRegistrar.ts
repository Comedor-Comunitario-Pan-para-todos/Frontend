import type { TurnoDeLaExcepcion } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'

/** El turno al que se le va a registrar una excepción. */
export interface TurnoPorRegistrar extends TurnoDeLaExcepcion {
  /** Momento en que se entregó el turno, en ISO 8601. */
  readonly entregadoEn: string
}
