import type { CriteriosCuentas } from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import type { NuevaCuenta } from '@/modules/cuentas/domain/NuevaCuenta.ts'
import type { ParametrosConsulta } from '@/shared/infrastructure/http/HttpClient.ts'

export function aParametrosDeConsulta({
  busqueda,
  rol,
  estado,
  pagina,
  porPagina,
}: CriteriosCuentas): ParametrosConsulta {
  return {
    page: pagina,
    limit: porPagina,
    search: busqueda === '' ? undefined : busqueda,
    rol: rol ?? undefined,
    activo: estado === 'todas' ? undefined : estado === 'activas',
  }
}

export function aCuerpoDeCreacion({ nombreCompleto, email, rol, contrasenaTemporal }: NuevaCuenta) {
  return { nombreCompleto, email, rol, password: contrasenaTemporal }
}
