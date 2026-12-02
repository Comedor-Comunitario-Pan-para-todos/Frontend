import { z } from 'zod'
import type { Asignacion } from '@/modules/convocatorias/domain/Asignacion.ts'
import {
  ESTADOS_DE_CONVOCATORIA,
  FRANJAS,
  type Convocatoria,
} from '@/modules/convocatorias/domain/Convocatoria.ts'
import {
  ESTADOS_DE_DISPONIBILIDAD,
  type Disponibilidad,
} from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { PUESTOS } from '@/modules/convocatorias/domain/Puesto.ts'
import { esHora } from '@/modules/convocatorias/domain/reglasDeConvocatoria.ts'
import { esFechaCalendario } from '@/shared/domain/fechaCalendario.ts'

// Contrato del módulo `voluntariado` del backend (Backend#52). `horaInicio` y `horaFin` son lo que
// el front espera: la issue pide publicar la hora y el backend todavía no la guarda.

const LARGO_FECHA = 'AAAA-MM-DD'.length
const LARGO_HORA = 'HH:mm'.length

const esquemaMomento = z.iso.datetime({ offset: true })

const esquemaFecha = z
  .string()
  .transform((fecha) => fecha.slice(0, LARGO_FECHA))
  .refine(esFechaCalendario)

// MySQL devuelve las horas con segundos.
const esquemaHora = z
  .string()
  .transform((hora) => hora.slice(0, LARGO_HORA))
  .refine(esHora)

export const esquemaConvocatoria: z.ZodType<Convocatoria> = z
  .object({
    id: z.string().min(1),
    fecha: esquemaFecha,
    franjaHoraria: z.enum(FRANJAS),
    horaInicio: esquemaHora,
    horaFin: esquemaHora,
    cuposTotales: z.number().int().positive(),
    cuposAsignados: z.number().int().nonnegative(),
    estado: z.enum(ESTADOS_DE_CONVOCATORIA),
  })
  .transform((dto) => ({
    id: dto.id,
    fecha: dto.fecha,
    franja: dto.franjaHoraria,
    horaInicio: dto.horaInicio,
    horaFin: dto.horaFin,
    cupos: dto.cuposTotales,
    cuposConfirmados: dto.cuposAsignados,
    estado: dto.estado,
  }))

interface PaginaDeConvocatorias {
  readonly convocatorias: Convocatoria[]
  readonly totalPaginas: number
}

export const esquemaPaginaDeConvocatorias: z.ZodType<PaginaDeConvocatorias> = z
  .object({
    data: z.array(esquemaConvocatoria),
    meta: z.object({ totalPages: z.number().int().nonnegative() }),
  })
  .transform(({ data, meta }) => ({ convocatorias: data, totalPaginas: meta.totalPages }))

/** El backend guarda el motivo dentro de las observaciones, después de esta marca. */
const MARCA_DE_CANCELACION = 'Cancelado: '

function leerMotivo(observaciones: string | null | undefined): string | null {
  const posicion = observaciones?.lastIndexOf(MARCA_DE_CANCELACION) ?? -1
  if (!observaciones || posicion === -1) return null
  return observaciones.slice(posicion + MARCA_DE_CANCELACION.length)
}

const esquemaDisponibilidad: z.ZodType<Disponibilidad> = z
  .object({
    id: z.string().min(1),
    convocatoriaId: z.string().min(1),
    estado: z.enum(ESTADOS_DE_DISPONIBILIDAD),
    observaciones: z.string().nullish(),
    fechaRegistro: esquemaMomento,
    actualizadoEn: esquemaMomento,
    voluntario: z.object({ id: z.string().min(1), nombreCompleto: z.string() }),
  })
  .transform((dto) => {
    const cancelo = dto.estado === 'CANCELADO'
    return {
      id: dto.id,
      idConvocatoria: dto.convocatoriaId,
      voluntario: dto.voluntario,
      estado: dto.estado,
      motivoCancelacion: cancelo ? leerMotivo(dto.observaciones) : null,
      respondidaEn: cancelo ? dto.actualizadoEn : dto.fechaRegistro,
    }
  })

export const esquemaDisponibilidades: z.ZodType<Disponibilidad[]> = z.array(esquemaDisponibilidad)

// Cada asignación trae la respuesta completa, con el turno y el correo del voluntario. Solo se
// toma de qué turno es.
const esquemaAsignacion: z.ZodType<Asignacion> = z
  .object({
    id: z.string().min(1),
    disponibilidadId: z.string().min(1),
    estacionTrabajo: z.enum(PUESTOS),
    disponibilidad: z.object({ convocatoriaId: z.string().min(1) }),
  })
  .transform((dto) => ({
    id: dto.id,
    idDisponibilidad: dto.disponibilidadId,
    idConvocatoria: dto.disponibilidad.convocatoriaId,
    puesto: dto.estacionTrabajo,
  }))

export const esquemaAsignaciones: z.ZodType<Asignacion[]> = z.array(esquemaAsignacion)
