import type { Convocatoria, Franja } from '@/modules/convocatorias/domain/Convocatoria.ts'

/** Espacio que no se parte: la hora no queda en dos líneas. */
const ESPACIO_FIJO = ' '

const MEDIODIA = 12

export const NOMBRE_DE_FRANJA: Record<Franja, string> = {
  MANANA_PREPARACION: 'Mañana · Preparación',
  MEDIODIA_SERVICIO: 'Mediodía · Servicio',
  TARDE_CIERRE_LAVADO: 'Tarde · Cierre y lavado',
}

/** La franja dentro de una frase: «en la mañana». */
export const MOMENTO_DE_FRANJA: Record<Franja, string> = {
  MANANA_PREPARACION: 'en la mañana',
  MEDIODIA_SERVICIO: 'al mediodía',
  TARDE_CIERRE_LAVADO: 'en la tarde',
}

/** «Sábado 5 de diciembre». `fecha` es AAAA-MM-DD. */
export function textoDeFecha(fecha: string): string {
  // Al mediodía de Colombia: en cualquier zona horaria sigue siendo el mismo día.
  const momento = new Date(`${fecha}T12:00:00-05:00`)
  const enColombia = { timeZone: 'America/Bogota' } as const
  const semana = momento.toLocaleDateString('es-CO', { ...enColombia, weekday: 'long' })
  const dia = momento.toLocaleDateString('es-CO', { ...enColombia, day: 'numeric', month: 'long' })
  return `${semana.charAt(0).toUpperCase()}${semana.slice(1)} ${dia}`
}

/** El título de cada día de la lista: «Hoy, martes 1 de diciembre». */
export function textoDeDia(fecha: string, hoy: string): string {
  const texto = textoDeFecha(fecha)
  return fecha === hoy ? `Hoy, ${enFrase(texto)}` : texto
}

/** Empieza en minúscula, para ir dentro de una frase. */
export function enFrase(texto: string): string {
  return texto.charAt(0).toLowerCase() + texto.slice(1)
}

/** «8:00 a. m.», a partir de la hora en 24 horas («08:00»). */
export function textoDeHora(hora: string): string {
  const [horas = 0, minutos = 0] = hora.split(':').map(Number)
  const sufijo = horas < MEDIODIA ? 'a.' : 'p.'
  const enDoce = `${horas % MEDIODIA || MEDIODIA}:${String(minutos).padStart(2, '0')}`
  return [enDoce, sufijo, 'm.'].join(ESPACIO_FIJO)
}

export function textoDeHorario({
  horaInicio,
  horaFin,
}: Pick<Convocatoria, 'horaInicio' | 'horaFin'>): string {
  return `${textoDeHora(horaInicio)} – ${textoDeHora(horaFin)}`
}

export function textoDeCupos(cupos: number): string {
  return cupos === 1 ? '1 cupo' : `${cupos} cupos`
}

export function textoDeFaltantes(faltan: number): string {
  return faltan === 1 ? 'Falta 1' : `Faltan ${faltan}`
}

/** Lo que le importa a quien va a confirmar: «Quedan 2 de 6 cupos». */
export function textoDeCuposLibres(libres: number, cupos: number): string {
  return `${libres === 1 ? 'Queda 1' : `Quedan ${libres}`} de ${textoDeCupos(cupos)}`
}

/** «sábado 5 de diciembre, 8:00 a. m.», para ir dentro de una frase. */
export function textoDeTurno({
  fecha,
  horaInicio,
}: Pick<Convocatoria, 'fecha' | 'horaInicio'>): string {
  return `${enFrase(textoDeFecha(fecha))}, ${textoDeHora(horaInicio)}`
}
