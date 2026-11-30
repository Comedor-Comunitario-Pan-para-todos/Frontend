import type { Rol } from './Usuario.ts'

export const NOMBRE_DE_ROL: Readonly<Record<Rol, string>> = {
  COORDINADORA: 'Coordinadora',
  PRESIDENTE_JAC: 'Presidente JAC',
  VOLUNTARIO: 'Voluntario',
  DONANTE: 'Donante',
}
