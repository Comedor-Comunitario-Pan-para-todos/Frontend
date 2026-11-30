import type { Rol } from '@/modules/auth/domain/Usuario.ts'

export const ALCANCE_DE_ROL: Readonly<Record<Rol, string>> = {
  VOLUNTARIO: 'Turnos, beneficiarios e inventario de la jornada.',
  PRESIDENTE_JAC: 'Reportes de gestión y padrón para la Alcaldía.',
  COORDINADORA: 'Acceso completo: datos sensibles, reportes y cuentas.',
  DONANTE: 'Sus aportes y el seguimiento de sus donaciones.',
}

// De menos a más acceso; el donante va aparte porque solo ve lo suyo.
export const ROLES_POR_ACCESO: readonly Rol[] = [
  'VOLUNTARIO',
  'PRESIDENTE_JAC',
  'COORDINADORA',
  'DONANTE',
]
