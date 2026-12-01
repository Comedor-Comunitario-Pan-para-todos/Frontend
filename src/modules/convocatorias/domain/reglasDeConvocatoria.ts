import { esFechaCalendario } from '@/shared/domain/fechaCalendario.ts'
import { esFranja, type DatosDeConvocatoria, type Franja } from './Convocatoria.ts'

export const CUPOS_MINIMOS = 1

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/

/** Lo que falta o está mal en cada campo. Sin errores, queda vacío. */
export interface ErroresDeConvocatoria {
  readonly fecha?: 'vacia' | 'invalida' | 'pasada'
  readonly franja?: 'sin-elegir'
  readonly horaInicio?: 'vacia' | 'invalida'
  readonly horaFin?: 'vacia' | 'invalida' | 'no-posterior-al-inicio'
  readonly cupos?: 'no-es-entero-positivo'
}

/** Lo que se diligencia en el formulario: la franja empieza sin elegir. */
export interface BorradorDeConvocatoria extends Omit<DatosDeConvocatoria, 'franja'> {
  readonly franja: string
}

export function esHora(texto: string): boolean {
  return HORA.test(texto)
}

export function sonCuposValidos(cupos: number): boolean {
  return Number.isInteger(cupos) && cupos >= CUPOS_MINIMOS
}

function errorDeFecha(fecha: string, hoy: string): ErroresDeConvocatoria['fecha'] {
  if (fecha === '') return 'vacia'
  if (!esFechaCalendario(fecha)) return 'invalida'
  return fecha < hoy ? 'pasada' : undefined
}

function errorDeHoraInicio(hora: string): ErroresDeConvocatoria['horaInicio'] {
  if (hora === '') return 'vacia'
  return esHora(hora) ? undefined : 'invalida'
}

function errorDeHoraFin(fin: string, inicio: string): ErroresDeConvocatoria['horaFin'] {
  const error = errorDeHoraInicio(fin)
  if (error) return error
  return esHora(inicio) && fin <= inicio ? 'no-posterior-al-inicio' : undefined
}

/** Qué falta para publicar la convocatoria. `hoy` es la fecha de Colombia, en AAAA-MM-DD. */
export function erroresDeConvocatoria(
  borrador: BorradorDeConvocatoria,
  hoy: string,
): ErroresDeConvocatoria {
  const fecha = errorDeFecha(borrador.fecha, hoy)
  const horaInicio = errorDeHoraInicio(borrador.horaInicio)
  const horaFin = errorDeHoraFin(borrador.horaFin, borrador.horaInicio)

  return {
    ...(fecha && { fecha }),
    ...(!esFranja(borrador.franja) && { franja: 'sin-elegir' }),
    ...(horaInicio && { horaInicio }),
    ...(horaFin && { horaFin }),
    ...(!sonCuposValidos(borrador.cupos) && { cupos: 'no-es-entero-positivo' }),
  }
}

export function sePuedePublicar<T extends BorradorDeConvocatoria>(
  borrador: T,
  hoy: string,
): borrador is T & { readonly franja: Franja } {
  return Object.keys(erroresDeConvocatoria(borrador, hoy)).length === 0
}
