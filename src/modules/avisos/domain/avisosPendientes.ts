import { diasParaVencer } from '@/modules/inventario/index.ts'
import type { AvisoDeVencimiento } from './AvisoDeVencimiento.ts'

/** Un lote con avisos sin leer. Si tiene dos (por vencer y bloqueado), se muestra una sola vez. */
export interface LoteConAviso {
  readonly idLote: string
  readonly codigoLote: string
  readonly insumo: string
  readonly fechaVencimiento: string
  readonly bloqueado: boolean
  /** Todos los avisos del lote: al marcarlo como leído se marcan todos. */
  readonly idsDeAvisos: readonly string[]
}

export interface AvisosPendientes {
  /** Ya vencieron o el sistema los bloqueó: hay que revisarlos antes de usarlos. */
  readonly vencidos: readonly LoteConAviso[]
  /** Vencen pronto: conviene usarlos primero (FEFO). */
  readonly porVencer: readonly LoteConAviso[]
}

function unirPorLote(avisos: readonly AvisoDeVencimiento[]): LoteConAviso[] {
  const porLote = new Map<string, LoteConAviso>()
  for (const aviso of avisos) {
    const anterior = porLote.get(aviso.idLote)
    porLote.set(aviso.idLote, {
      idLote: aviso.idLote,
      codigoLote: aviso.codigoLote,
      insumo: aviso.insumo,
      fechaVencimiento: aviso.fechaVencimiento,
      bloqueado: (anterior?.bloqueado ?? false) || aviso.tipo === 'LOTE_BLOQUEADO',
      idsDeAvisos: [...(anterior?.idsDeAvisos ?? []), aviso.id],
    })
  }
  return [...porLote.values()]
}

function primeroElQueVenceAntes(a: LoteConAviso, b: LoteConAviso): number {
  return (
    a.fechaVencimiento.localeCompare(b.fechaVencimiento) || a.insumo.localeCompare(b.insumo, 'es')
  )
}

/**
 * Separa los lotes vencidos de los que vencen pronto. Cuenta los días con la fecha de hoy y no
 * con lo que guardó el servidor, que no los actualiza después de crear el aviso.
 */
export function separarAvisos(
  avisos: readonly AvisoDeVencimiento[],
  hoy: string,
): AvisosPendientes {
  const lotes = unirPorLote(avisos).toSorted(primeroElQueVenceAntes)
  const vencido = (lote: LoteConAviso) =>
    lote.bloqueado || diasParaVencer(lote.fechaVencimiento, hoy) < 0

  return {
    vencidos: lotes.filter(vencido),
    porVencer: lotes.filter((lote) => !vencido(lote)),
  }
}

export function totalDeLotesConAviso({ vencidos, porVencer }: AvisosPendientes): number {
  return vencidos.length + porVencer.length
}
