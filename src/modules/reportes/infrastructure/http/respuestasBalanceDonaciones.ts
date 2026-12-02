import { z } from 'zod'
import {
  UNIDADES_DE_MEDIDA,
  type UnidadDeMedida,
} from '@/modules/inventario/domain/unidadDeMedida.ts'
import type {
  AlcanceBalance,
  BalanceDonaciones,
  BalancePorUnidad,
} from '@/modules/reportes/domain/BalanceDonaciones.ts'

const conteo = z.number().int().nonnegative()

// MySQL devuelve los decimales como texto.
const cantidad = z
  .union([z.number(), z.string().trim().min(1).transform(Number)])
  .pipe(z.number().nonnegative())

const ALCANCES: Record<'GLOBAL' | 'PROPIO_DONANTE', AlcanceBalance> = {
  GLOBAL: 'COMEDOR',
  PROPIO_DONANTE: 'DONANTE',
}

function esUnidad(texto: string): texto is UnidadDeMedida {
  return UNIDADES_DE_MEDIDA.some((unidad) => unidad === texto)
}

const filaPorUnidad = z.object({
  unidadMedida: z.string(),
  recibido: cantidad,
  usado: cantidad,
  descartado: cantidad,
})

export const esquemaBalanceDonaciones = z
  .object({
    periodo: z.string(),
    alcance: z.enum(['GLOBAL', 'PROPIO_DONANTE']),
    totalDonacionesRecibidas: conteo,
    pesoTotalRecibidoKg: cantidad,
    totalMovimientosUso: conteo,
    totalDescartesRegistrados: conteo,
    resumenPorUnidad: z.array(filaPorUnidad),
  })
  .transform((dto): BalanceDonaciones => ({
    periodo: dto.periodo,
    alcance: ALCANCES[dto.alcance],
    donacionesRecibidas: dto.totalDonacionesRecibidas,
    kilosRecibidos: dto.pesoTotalRecibidoKg,
    usosRegistrados: dto.totalMovimientosUso,
    descartesRegistrados: dto.totalDescartesRegistrados,
    // Una unidad que el frontend no conoce se deja por fuera en vez de romper la pantalla.
    porUnidad: dto.resumenPorUnidad.flatMap(
      ({ unidadMedida, recibido, usado, descartado }): BalancePorUnidad[] =>
        esUnidad(unidadMedida) ? [{ unidad: unidadMedida, recibido, usado, descartado }] : [],
    ),
  }))
