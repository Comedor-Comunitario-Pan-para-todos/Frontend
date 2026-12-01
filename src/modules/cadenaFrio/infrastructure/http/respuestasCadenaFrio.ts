import { z } from 'zod'
import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import type { IncidenteDeFrio } from '@/modules/cadenaFrio/domain/IncidenteDeFrio.ts'
import { TIPOS_DE_EQUIPO } from '@/modules/cadenaFrio/domain/tipoDeEquipo.ts'

const esquemaEquipo = z.object({
  id: z.string().min(1),
  nombre: z.string(),
  tipo: z.enum(TIPOS_DE_EQUIPO),
  activo: z.boolean(),
}) satisfies z.ZodType<EquipoDeFrio>

export const esquemaEquipos = z.array(esquemaEquipo)

export const esquemaIncidente = z
  .object({
    id: z.string().min(1),
    equipoId: z.string().min(1),
    temperaturaObservada: z.number(),
    minutosTranscurridos: z.number().int(),
    insumosAfectados: z.array(z.string()),
    accionCorrectiva: z.string(),
    registradoEn: z.iso.datetime({ offset: true }),
  })
  .transform((dto): IncidenteDeFrio => ({
    id: dto.id,
    idEquipo: dto.equipoId,
    temperatura: dto.temperaturaObservada,
    minutos: dto.minutosTranscurridos,
    insumosAfectados: dto.insumosAfectados,
    accionCorrectiva: dto.accionCorrectiva,
    registradoEn: dto.registradoEn,
  }))
