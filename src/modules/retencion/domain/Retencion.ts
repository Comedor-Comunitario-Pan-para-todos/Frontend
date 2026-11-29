import type { PlazosRetencion } from './PlazosRetencion.ts'

/** Los plazos que rigen hoy y quién los dejó así. */
export interface PoliticaRetencion extends PlazosRetencion {
  /** Momento del último cambio, en ISO 8601. */
  readonly actualizadaEn: string
  /** Nombre de quien hizo el cambio, o `null` si el servidor no lo manda. */
  readonly actualizadaPor: string | null
}

interface EventoBase {
  readonly id: string
  /** Momento del evento, en ISO 8601. */
  readonly registradoEn: string
}

/** Una Coordinadora definió o cambió los plazos. */
export interface CambioDePlazos extends EventoBase {
  readonly tipo: 'CAMBIO'
  /** Nombre de quien hizo el cambio, o `null` si el servidor no lo manda. */
  readonly operador: string | null
  /** `null` cuando los plazos se definieron por primera vez. */
  readonly anterior: PlazosRetencion | null
  readonly vigente: PlazosRetencion
}

/**
 * Revisión automática de cada día. Cuenta las personas cuyos datos cumplieron el plazo y quedan
 * en verificación antes de eliminarse (HU-23): la revisión no borra nada.
 */
export interface RevisionDiaria extends EventoBase {
  readonly tipo: 'REVISION'
  readonly basicosEnVerificacion: number
  readonly sensiblesEnVerificacion: number
}

export type EventoRetencion = CambioDePlazos | RevisionDiaria

export interface Retencion {
  /** `null` mientras nadie haya definido los plazos. */
  readonly politica: PoliticaRetencion | null
  readonly historial: readonly EventoRetencion[]
}
