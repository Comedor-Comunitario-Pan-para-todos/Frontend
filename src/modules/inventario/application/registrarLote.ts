import { esNuevoLoteValido } from '@/modules/inventario/domain/esNuevoLoteValido.ts'
import { limpiarNuevoLote } from '@/modules/inventario/domain/limpiarNuevoLote.ts'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import { LoteInvalido } from '@/modules/inventario/domain/LoteInvalido.ts'
import type { NuevoLote } from '@/modules/inventario/domain/NuevoLote.ts'
import type { InventarioRepository } from './ports/InventarioRepository.ts'

interface Dependencias {
  readonly repositorio: InventarioRepository
  readonly hoy: () => string
}

export type RegistrarLote = (lote: NuevoLote) => Promise<Lote>

export function crearRegistrarLote({ repositorio, hoy }: Dependencias): RegistrarLote {
  return async (lote) => {
    const limpio = limpiarNuevoLote(lote)
    if (!esNuevoLoteValido(limpio, hoy())) throw new LoteInvalido(limpio)
    return repositorio.registrar(limpio)
  }
}
