import type { Convocatoria } from './Convocatoria.ts'

/** Convocatorias de un mismo día, de la más temprana a la más tarde. */
export interface DiaDeConvocatorias {
  readonly fecha: string
  readonly convocatorias: readonly Convocatoria[]
}

function compararPorMomento(a: Convocatoria, b: Convocatoria): number {
  return a.fecha.localeCompare(b.fecha) || a.horaInicio.localeCompare(b.horaInicio)
}

/** Las de hoy en adelante, la más próxima primero. Las canceladas no se muestran. */
export function proximas(convocatorias: readonly Convocatoria[], hoy: string): Convocatoria[] {
  return convocatorias
    .filter(({ fecha, estado }) => fecha >= hoy && estado !== 'CANCELADA')
    .sort(compararPorMomento)
}

/** Reúne por día las convocatorias, que ya vienen ordenadas. */
export function agruparPorDia(convocatorias: readonly Convocatoria[]): DiaDeConvocatorias[] {
  const porFecha = new Map<string, Convocatoria[]>()
  for (const convocatoria of convocatorias) {
    const delDia = porFecha.get(convocatoria.fecha) ?? []
    porFecha.set(convocatoria.fecha, [...delDia, convocatoria])
  }
  return [...porFecha].map(([fecha, delDia]) => ({ fecha, convocatorias: delDia }))
}
