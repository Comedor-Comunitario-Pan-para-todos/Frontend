import { FILTRO_INICIAL, type FiltroCuentas } from '@/modules/cuentas/domain/filtroCuentas.ts'
import type { CuentasRepository, PaginaDeCuentas } from './ports/CuentasRepository.ts'

interface Dependencias {
  readonly repositorio: CuentasRepository
}

export type ConsultarCuentas = (
  filtro?: FiltroCuentas,
  signal?: AbortSignal,
) => Promise<PaginaDeCuentas>

export const CUENTAS_POR_PAGINA = 10

export function crearConsultarCuentas({ repositorio }: Dependencias): ConsultarCuentas {
  return (filtro = FILTRO_INICIAL, signal) =>
    repositorio.consultar(
      {
        ...filtro,
        busqueda: filtro.busqueda.replace(/\s+/g, ' ').trim(),
        porPagina: CUENTAS_POR_PAGINA,
      },
      signal,
    )
}
