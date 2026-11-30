import { z } from 'zod'
import {
  TIPOS_DE_EXCEPCION,
  type ExcepcionEntrega,
  type RegistroDeExcepcion,
} from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'

// Contrato del módulo `excepciones-entrega` del backend (Backend#40). `autorizadores` es la
// consulta que se le pidió: hoy el voluntario no tiene de dónde sacar la lista de Coordinadoras.

const esquemaMomento = z.iso.datetime({ offset: true })

const esquemaAutorizadorDto = z.object({ id: z.string().min(1), nombreCompleto: z.string() })

const esquemaTurnoDto = z
  .object({
    id: z.string().min(1),
    numeroTurno: z.number().int().positive(),
    beneficiario: z.object({ nombres: z.string(), apellidos: z.string() }),
  })
  .transform(({ id, numeroTurno, beneficiario }) => ({
    id,
    numero: numeroTurno,
    nombreCompleto: `${beneficiario.nombres} ${beneficiario.apellidos}`.trim(),
  }))

const esquemaExcepcionDto = z
  .object({
    id: z.string().min(1),
    turno: esquemaTurnoDto,
    tipoExcepcion: z.enum(TIPOS_DE_EXCEPCION),
    cantidadRaciones: z.number().int().positive(),
    justificacion: z.string(),
    autorizadoPorUsuario: esquemaAutorizadorDto,
    fechaHora: esquemaMomento,
  })
  .transform((dto) => ({
    id: dto.id,
    turno: dto.turno,
    tipo: dto.tipoExcepcion,
    cantidad: dto.cantidadRaciones,
    justificacion: dto.justificacion,
    autorizadaPor: dto.autorizadoPorUsuario,
    registradaEn: dto.fechaHora,
  }))

interface PaginaDeExcepciones {
  readonly excepciones: ExcepcionEntrega[]
  readonly totalPaginas: number
}

export const esquemaPaginaDeExcepciones: z.ZodType<PaginaDeExcepciones> = z
  .object({
    data: z.array(esquemaExcepcionDto),
    meta: z.object({ totalPages: z.number().int().nonnegative() }),
  })
  .transform(({ data, meta }) => ({ excepciones: data, totalPaginas: meta.totalPages }))

export const esquemaAutorizadores: z.ZodType<Autorizador[]> = z.array(esquemaAutorizadorDto)

// Al guardar, el backend no devuelve el turno ni a quien autorizó: solo se lee lo que puso él.
export const esquemaRegistro: z.ZodType<RegistroDeExcepcion> = z
  .object({ id: z.string().min(1), fechaHora: esquemaMomento })
  .transform(({ id, fechaHora }) => ({ id, registradaEn: fechaHora }))
