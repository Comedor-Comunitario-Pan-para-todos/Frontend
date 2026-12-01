import { z } from 'zod'
import { UNIDADES_DE_MEDIDA } from '@/modules/inventario/domain/unidadDeMedida.ts'
import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'
import { esFechaCalendario } from '@/shared/domain/fechaCalendario.ts'

const conteo = z.number().int().nonnegative()

const cantidad = z
  .union([z.number(), z.string().trim().min(1).transform(Number)])
  .pipe(z.number().nonnegative())

const asistenciaDiaria = z.object({
  fecha: z.string().refine(esFechaCalendario),
  turnosEmitidos: conteo,
  turnosAtendidos: conteo,
})

const descartePorUnidad = z.object({
  unidadMedida: z.enum(UNIDADES_DE_MEDIDA),
  cantidad,
})

export const esquemaReporteGestion = z
  .object({
    periodo: z.string(),
    turnosEmitidos: conteo,
    turnosAtendidos: conteo,
    diasAtencion: conteo,
    descartesRegistrados: conteo,
    actasAutorizadas: conteo,
    asistenciaDiaria: z.array(asistenciaDiaria),
    descartesPorUnidad: z.array(descartePorUnidad),
  })
  .transform((dto): ReporteGestion => ({
    periodo: dto.periodo,
    turnosEmitidos: dto.turnosEmitidos,
    turnosAtendidos: dto.turnosAtendidos,
    diasAtencion: dto.diasAtencion,
    descartesRegistrados: dto.descartesRegistrados,
    actasAutorizadas: dto.actasAutorizadas,
    asistenciaDiaria: dto.asistenciaDiaria,
    descartesPorUnidad: dto.descartesPorUnidad.map(({ unidadMedida, cantidad }) => ({
      unidad: unidadMedida,
      cantidad,
    })),
  }))
