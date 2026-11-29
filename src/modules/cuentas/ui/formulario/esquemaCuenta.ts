import { z } from 'zod'
import { ROLES } from '@/modules/auth/domain/Usuario.ts'
import type { Cuenta } from '@/modules/cuentas/domain/Cuenta.ts'

const MAXIMO_NOMBRE = 255
const MINIMO_CONTRASENA = 8

export const esquemaEditarCuenta = z.object({
  nombreCompleto: z
    .string()
    .trim()
    .min(1, 'Escriba el nombre completo de la persona.')
    .max(MAXIMO_NOMBRE, `El nombre no puede pasar de ${MAXIMO_NOMBRE} caracteres.`),
  email: z.string().trim().pipe(z.email('Revise el correo: debe verse como nombre@dominio.com.')),
  rol: z.enum(ROLES, 'Elija el rol de la persona.'),
})

export const esquemaCrearCuenta = esquemaEditarCuenta.extend({
  contrasenaTemporal: z
    .string()
    .min(MINIMO_CONTRASENA, `La contraseña debe tener al menos ${MINIMO_CONTRASENA} caracteres.`),
})

export type CamposEditarCuenta = z.input<typeof esquemaEditarCuenta>
export type CamposCrearCuenta = z.input<typeof esquemaCrearCuenta>

export const CAMPOS_INICIALES: CamposCrearCuenta = {
  nombreCompleto: '',
  email: '',
  rol: 'VOLUNTARIO',
  contrasenaTemporal: '',
}

export function camposDe({ nombreCompleto, email, rol }: Cuenta): CamposEditarCuenta {
  return { nombreCompleto, email, rol }
}
