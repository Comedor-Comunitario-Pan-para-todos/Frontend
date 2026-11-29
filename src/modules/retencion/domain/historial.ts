import type { EventoRetencion, PoliticaRetencion, Retencion, RevisionDiaria } from './Retencion.ts'

/** La revisión es diaria: sin filtro, los cambios de plazos se perderían entre las revisiones. */
export const FILTROS_DE_HISTORIAL = ['TODO', 'CAMBIOS', 'REVISIONES'] as const

export type FiltroDeHistorial = (typeof FILTROS_DE_HISTORIAL)[number]

const TIPO_DEL_FILTRO = { CAMBIOS: 'CAMBIO', REVISIONES: 'REVISION' } as const

export function esFiltroDeHistorial(valor: string): valor is FiltroDeHistorial {
  return (FILTROS_DE_HISTORIAL as readonly string[]).includes(valor)
}

export function recientesPrimero(historial: readonly EventoRetencion[]): EventoRetencion[] {
  return [...historial].sort((a, b) => Date.parse(b.registradoEn) - Date.parse(a.registradoEn))
}

export function filtrarHistorial(
  historial: readonly EventoRetencion[],
  filtro: FiltroDeHistorial,
): EventoRetencion[] {
  if (filtro === 'TODO') return [...historial]
  return historial.filter((evento) => evento.tipo === TIPO_DEL_FILTRO[filtro])
}

export function ultimaRevision({ historial }: Retencion): RevisionDiaria | null {
  return (
    recientesPrimero(historial).find(
      (evento): evento is RevisionDiaria => evento.tipo === 'REVISION',
    ) ?? null
  )
}

/** Sus conteos se hicieron con otros plazos: ya no sirven hasta la próxima revisión. */
export function esAnteriorAlCambio(revision: RevisionDiaria, politica: PoliticaRetencion): boolean {
  return Date.parse(revision.registradoEn) < Date.parse(politica.actualizadaEn)
}
