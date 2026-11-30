import { z } from 'zod'
import { ROLES } from '@/modules/auth/domain/Usuario.ts'
import type { PaginaDeCuentas } from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'

export const esquemaCuenta = z
  .object({
    id: z.string().min(1),
    email: z.string(),
    nombreCompleto: z.string(),
    rol: z.enum(ROLES),
    activo: z.boolean(),
    updatedAt: z.string(),
  })
  .transform(({ id, email, nombreCompleto, rol, activo, updatedAt }): Cuenta => ({
    id,
    email,
    nombreCompleto,
    rol,
    activa: activo,
    actualizadaEn: updatedAt,
  }))

export const esquemaPaginaDeCuentas = z
  .object({
    data: z.array(esquemaCuenta),
    meta: z.object({
      total: z.number(),
      page: z.number(),
      totalPages: z.number(),
    }),
  })
  .transform(({ data, meta }): PaginaDeCuentas => ({
    cuentas: data,
    total: meta.total,
    pagina: meta.page,
    totalPaginas: meta.totalPages,
  }))
