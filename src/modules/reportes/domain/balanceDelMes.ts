import { UNIDADES_DE_MEDIDA } from '@/modules/inventario/domain/unidadDeMedida.ts'
import type { BalanceDonaciones, BalancePorUnidad } from './BalanceDonaciones.ts'

// Al Donante el servidor le manda lo usado y lo descartado en 0: no se separan por donante.
function tieneMovimiento(fila: BalancePorUnidad, balance: BalanceDonaciones): boolean {
  if (balance.alcance === 'DONANTE') return fila.recibido > 0
  return fila.recibido > 0 || fila.usado > 0 || fila.descartado > 0
}

/** Las filas que se muestran: solo unidades con movimiento, en el orden del inventario. */
export function filasDelBalance(balance: BalanceDonaciones): BalancePorUnidad[] {
  return balance.porUnidad
    .filter((fila) => tieneMovimiento(fila, balance))
    .toSorted((a, b) => UNIDADES_DE_MEDIDA.indexOf(a.unidad) - UNIDADES_DE_MEDIDA.indexOf(b.unidad))
}

export function sinMovimientos(balance: BalanceDonaciones): boolean {
  const sinConteos =
    balance.donacionesRecibidas === 0 &&
    (balance.alcance === 'DONANTE' ||
      (balance.usosRegistrados === 0 && balance.descartesRegistrados === 0))
  return sinConteos && filasDelBalance(balance).length === 0
}
