import { z } from 'zod'
import type {
  EventoRetencion,
  PoliticaRetencion,
  Retencion,
} from '@/modules/retencion/domain/Retencion.ts'

// Contrato del módulo `retencion` del backend (Backend#70). Los nombres de quien hizo el cambio
// son los que se le pidieron al backend: mientras no los mande, quedan en `null`.

const esquemaMomento = z.iso.datetime({ offset: true })
const esquemaDias = z.number().int().positive()
const esquemaNombre = z
  .string()
  .nullish()
  .transform((nombre) => nombre ?? null)

const esquemaPlazosDto = z.object({ diasBasicos: esquemaDias, diasSensibles: esquemaDias })

const esquemaPoliticaDto = z
  .object({
    diasBasicos: esquemaDias,
    diasSensibles: esquemaDias,
    actualizadaEn: esquemaMomento,
    actualizadaPorNombre: esquemaNombre,
  })
  .transform(({ actualizadaPorNombre, ...politica }) => ({
    ...politica,
    actualizadaPor: actualizadaPorNombre,
  }))

const esquemaCambioDto = z
  .object({
    evento: z.literal('CAMBIO_POLITICA'),
    id: z.string().min(1),
    registradoEn: esquemaMomento,
    operadorNombre: esquemaNombre,
    anterior: esquemaPlazosDto.nullable(),
    vigente: esquemaPlazosDto,
  })
  .transform(({ evento: _evento, operadorNombre, ...cambio }) => ({
    ...cambio,
    tipo: 'CAMBIO' as const,
    operador: operadorNombre,
  }))

const esquemaRevisionDto = z
  .object({
    evento: z.literal('VERIFICACION'),
    id: z.string().min(1),
    registradoEn: esquemaMomento,
    basicosPendientes: z.number().int().nonnegative(),
    sensiblesPendientes: z.number().int().nonnegative(),
  })
  .transform(({ id, registradoEn, basicosPendientes, sensiblesPendientes }) => ({
    tipo: 'REVISION' as const,
    id,
    registradoEn,
    basicosEnVerificacion: basicosPendientes,
    sensiblesEnVerificacion: sensiblesPendientes,
  }))

const esquemaEvento: z.ZodType<EventoRetencion> = z.union([esquemaCambioDto, esquemaRevisionDto])

export const esquemaPolitica: z.ZodType<PoliticaRetencion> = esquemaPoliticaDto

export const esquemaRetencion: z.ZodType<Retencion> = z.object({
  politica: esquemaPoliticaDto.nullable(),
  historial: z.array(esquemaEvento),
})
