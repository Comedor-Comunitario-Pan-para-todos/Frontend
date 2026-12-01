import { z } from 'zod'
import type { PaginaDeDescartes } from '@/modules/descartes/application/ports/DescartesRepository.ts'
import type { Descarte } from '@/modules/descartes/domain/Descarte.ts'
import { MOTIVOS_DE_DESCARTE } from '@/modules/descartes/domain/motivoDeDescarte.ts'
import { UNIDADES_DE_MEDIDA } from '@/modules/inventario/domain/unidadDeMedida.ts'

const cantidad = z.union([z.number(), z.string().trim().min(1).transform(Number)]).pipe(z.number())

const usuario = z.object({ id: z.string().min(1), nombreCompleto: z.string() })

export const esquemaDescarte = z
  .object({
    id: z.string().min(1),
    lote: z.object({
      id: z.string().min(1),
      codigoLote: z.string(),
      nombreInsumo: z.string(),
      unidadMedida: z.enum(UNIDADES_DE_MEDIDA),
    }),
    cantidad,
    motivo: z.enum(MOTIVOS_DE_DESCARTE),
    evaluadoPor: z
      .string()
      .nullish()
      .transform((texto) => texto ?? null),
    autorizadoPorUsuario: usuario,
    registradoPorUsuario: usuario,
    fechaHora: z.iso.datetime({ offset: true }),
  })
  .transform((dto): Descarte => ({
    id: dto.id,
    lote: {
      id: dto.lote.id,
      codigo: dto.lote.codigoLote,
      insumo: dto.lote.nombreInsumo,
      unidad: dto.lote.unidadMedida,
    },
    cantidad: dto.cantidad,
    motivo: dto.motivo,
    evaluadoPor: dto.evaluadoPor,
    autorizadoPor: dto.autorizadoPorUsuario,
    registradoPor: dto.registradoPorUsuario.nombreCompleto,
    registradoEn: dto.fechaHora,
  }))

export const esquemaPaginaDeDescartes = z
  .object({
    data: z.array(esquemaDescarte),
    total: z.number(),
    page: z.number(),
    totalPages: z.number(),
  })
  .transform(({ data, total, page, totalPages }): PaginaDeDescartes => ({
    descartes: data,
    total,
    pagina: page,
    totalPaginas: totalPages,
  }))
