import { z } from 'zod'
import {
  TIPOS_DE_AVISO,
  type AvisoDeVencimiento,
} from '@/modules/avisos/domain/AvisoDeVencimiento.ts'
import { esFechaCalendario } from '@/shared/domain/fechaCalendario.ts'

// Contrato del módulo `alertas-caducidad` del backend (Backend#106). `diasRestantes` y `mensaje`
// no se leen: el servidor los escribe al crear el aviso y no los vuelve a actualizar.

const fechaDeCalendario = z
  .string()
  .transform((fecha) => fecha.slice(0, 10))
  .refine(esFechaCalendario)

const esquemaAvisoDto = z
  .object({
    id: z.string().min(1),
    loteId: z.string().min(1),
    codigoLote: z.string(),
    nombreInsumo: z.string(),
    tipo: z.enum(TIPOS_DE_AVISO),
    fechaVencimiento: fechaDeCalendario,
  })
  .transform((dto): AvisoDeVencimiento => ({
    id: dto.id,
    idLote: dto.loteId,
    codigoLote: dto.codigoLote,
    insumo: dto.nombreInsumo,
    tipo: dto.tipo,
    fechaVencimiento: dto.fechaVencimiento,
  }))

interface PaginaDeAvisos {
  readonly avisos: AvisoDeVencimiento[]
  readonly totalPaginas: number
}

export const esquemaPaginaDeAvisos: z.ZodType<PaginaDeAvisos> = z
  .object({
    data: z.array(esquemaAvisoDto),
    totalPages: z.number().int().nonnegative(),
  })
  .transform(({ data, totalPages }) => ({ avisos: data, totalPaginas: totalPages }))
