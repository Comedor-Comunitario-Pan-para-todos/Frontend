import type { CriteriosInventario } from '@/modules/inventario/application/ports/InventarioRepository.ts'
import type { NuevoLote } from '@/modules/inventario/domain/NuevoLote.ts'
import { DIAS_DE_ALERTA } from '@/modules/inventario/domain/vencimiento.ts'
import type { ParametrosConsulta } from '@/shared/infrastructure/http/HttpClient.ts'

export function aParametrosDeConsulta({
  busqueda,
  estado,
  soloProximosAVencer,
  pagina,
  porPagina,
}: CriteriosInventario): ParametrosConsulta {
  return {
    page: pagina,
    limit: porPagina,
    nombreInsumo: busqueda === '' ? undefined : busqueda,
    estado: estado ?? undefined,
    proximoAVencerDias: soloProximosAVencer ? DIAS_DE_ALERTA : undefined,
  }
}

export function aCuerpoDeRegistro(lote: NuevoLote) {
  return {
    nombreInsumo: lote.insumo,
    categoria: lote.categoria,
    cantidadInicial: lote.cantidad,
    unidadMedida: lote.unidad,
    fechaRecepcion: lote.fechaRecepcion,
    fechaVencimiento: lote.fechaVencimiento,
    codigoLote: lote.codigo ?? undefined,
    nombreDonante: lote.donante ?? undefined,
    observaciones: lote.observaciones ?? undefined,
  }
}
