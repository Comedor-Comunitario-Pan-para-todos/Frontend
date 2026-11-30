import type { PaginaDeLotes } from '@/modules/inventario/application/ports/InventarioRepository.ts'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import type { NuevoLote } from '@/modules/inventario/domain/NuevoLote.ts'

export const HOY = '2026-11-29'

export const NUEVO_LOTE: NuevoLote = {
  insumo: 'Arroz Diana',
  categoria: 'Granos y cereales',
  cantidad: 50,
  unidad: 'KG',
  fechaRecepcion: '2026-11-28',
  fechaVencimiento: '2027-05-30',
  codigo: null,
  donante: 'Supermercado La Esquina',
  observaciones: null,
}

export const LOTE: Lote = {
  id: 'lote-1',
  codigo: 'LOT-2026-ARR-001',
  insumo: 'Arroz Diana',
  categoria: 'Granos y cereales',
  cantidadInicial: 50,
  cantidadActual: 50,
  unidad: 'KG',
  fechaRecepcion: '2026-11-28',
  fechaVencimiento: '2027-05-30',
  estado: 'DISPONIBLE',
  donante: 'Supermercado La Esquina',
  observaciones: null,
}

export const PAGINA_DE_LOTES: PaginaDeLotes = {
  lotes: [LOTE],
  total: 1,
  pagina: 1,
  totalPaginas: 1,
}
