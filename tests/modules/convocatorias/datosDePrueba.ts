import type {
  Convocatoria,
  DatosDeConvocatoria,
} from '@/modules/convocatorias/domain/Convocatoria.ts'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'

export const HOY = '2026-12-01'

export const DATOS_SABADO: DatosDeConvocatoria = {
  fecha: '2026-12-05',
  franja: 'MANANA_PREPARACION',
  horaInicio: '08:00',
  horaFin: '11:00',
  cupos: 6,
}

export const CONVOCATORIA_SABADO: Convocatoria = {
  ...DATOS_SABADO,
  id: 'con-sabado',
  cuposConfirmados: 4,
  estado: 'ABIERTA',
}

export const CONVOCATORIA_SABADO_MEDIODIA: Convocatoria = {
  ...CONVOCATORIA_SABADO,
  id: 'con-sabado-mediodia',
  franja: 'MEDIODIA_SERVICIO',
  horaInicio: '11:00',
  horaFin: '14:00',
  cupos: 5,
  cuposConfirmados: 0,
}

export const CONVOCATORIA_HOY: Convocatoria = {
  id: 'con-hoy',
  fecha: HOY,
  franja: 'TARDE_CIERRE_LAVADO',
  horaInicio: '14:00',
  horaFin: '16:30',
  cupos: 3,
  cuposConfirmados: 3,
  estado: 'COMPLETA',
}

export const DISPONIBILIDAD_CARLOS: Disponibilidad = {
  id: 'dis-carlos',
  idConvocatoria: CONVOCATORIA_SABADO.id,
  voluntario: { id: 'usu-carlos', nombreCompleto: 'Carlos Restrepo' },
  estado: 'POSTULADO',
  motivoCancelacion: null,
  respondidaEn: '2026-11-30T14:20:00.000Z',
}

export const DISPONIBILIDAD_MARTA: Disponibilidad = {
  ...DISPONIBILIDAD_CARLOS,
  id: 'dis-marta',
  voluntario: { id: 'usu-marta', nombreCompleto: 'Marta Gómez' },
  estado: 'SELECCIONADO',
  respondidaEn: '2026-11-30T16:42:00.000Z',
}

export const DISPONIBILIDAD_ELENA: Disponibilidad = {
  ...DISPONIBILIDAD_CARLOS,
  id: 'dis-elena',
  voluntario: { id: 'usu-elena', nombreCompleto: 'Elena Torres' },
  estado: 'CANCELADO',
  motivoCancelacion: 'Ese día le cambiaron el turno en el trabajo.',
  respondidaEn: '2026-12-01T15:05:00.000Z',
}
