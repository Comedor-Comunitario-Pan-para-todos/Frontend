import { z } from 'zod'
import type { PaginaDeLotes } from '@/modules/inventario/application/ports/InventarioRepository.ts'
import { ESTADOS_DE_LOTE } from '@/modules/inventario/domain/estadoDeLote.ts'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import { UNIDADES_DE_MEDIDA } from '@/modules/inventario/domain/unidadDeMedida.ts'
import { esFechaCalendario } from '@/shared/domain/fechaCalendario.ts'

const cantidad = z.union([z.number(), z.string().trim().min(1).transform(Number)]).pipe(z.number())

const fechaDeCalendario = z
  .string()
  .transform((fecha) => fecha.slice(0, 10))
  .refine(esFechaCalendario)

const textoOpcional = z
  .string()
  .nullish()
  .transform((texto) => texto ?? null)

export const esquemaLote = z
  .object({
    id: z.string().min(1),
    codigoLote: z.string(),
    nombreInsumo: z.string(),
    categoria: z.string(),
    cantidadInicial: cantidad,
    cantidadActual: cantidad,
    unidadMedida: z.enum(UNIDADES_DE_MEDIDA),
    fechaRecepcion: fechaDeCalendario,
    fechaVencimiento: fechaDeCalendario,
    estado: z.enum(ESTADOS_DE_LOTE),
    nombreDonante: textoOpcional,
    observaciones: textoOpcional,
  })
  .transform((dto): Lote => ({
    id: dto.id,
    codigo: dto.codigoLote,
    insumo: dto.nombreInsumo,
    categoria: dto.categoria,
    cantidadInicial: dto.cantidadInicial,
    cantidadActual: dto.cantidadActual,
    unidad: dto.unidadMedida,
    fechaRecepcion: dto.fechaRecepcion,
    fechaVencimiento: dto.fechaVencimiento,
    estado: dto.estado,
    donante: dto.nombreDonante,
    observaciones: dto.observaciones,
  }))

export const esquemaPaginaDeLotes = z
  .object({
    data: z.array(esquemaLote),
    total: z.number(),
    page: z.number(),
    totalPages: z.number(),
  })
  .transform(({ data, total, page, totalPages }): PaginaDeLotes => ({
    lotes: data,
    total,
    pagina: page,
    totalPaginas: totalPages,
  }))
