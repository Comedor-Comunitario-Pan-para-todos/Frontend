import { describe, expect, it } from 'vitest'
import {
  enFrase,
  textoDeCupos,
  textoDeCuposLibres,
  textoDeDia,
  textoDeFaltantes,
  textoDeFecha,
  textoDeHora,
  textoDeHorario,
  textoDeTurno,
} from '@/modules/convocatorias/ui/convocatoria/textos.ts'

/** Los espacios fijos de las horas, como espacios normales. */
function normal(texto: string) {
  return texto.replaceAll(' ', ' ')
}

describe('textos de las convocatorias', () => {
  it('la fecha se lee como se dice', () => {
    expect(textoDeFecha('2026-12-05')).toBe('Sábado 5 de diciembre')
    expect(enFrase(textoDeFecha('2026-12-05'))).toBe('sábado 5 de diciembre')
  })

  it('el día de hoy se distingue de los demás', () => {
    expect(textoDeDia('2026-12-01', '2026-12-01')).toBe('Hoy, martes 1 de diciembre')
    expect(textoDeDia('2026-12-05', '2026-12-01')).toBe('Sábado 5 de diciembre')
  })

  it.each([
    ['00:00', '12:00 a. m.'],
    ['08:05', '8:05 a. m.'],
    ['12:00', '12:00 p. m.'],
    ['16:30', '4:30 p. m.'],
  ])('%s se lee %s y no se parte en dos líneas', (hora, texto) => {
    expect(normal(textoDeHora(hora))).toBe(texto)
    expect(textoDeHora(hora)).not.toContain(' ')
  })

  it('el horario va de la hora de inicio a la de fin', () => {
    const horario = textoDeHorario({ horaInicio: '08:00', horaFin: '11:00' })

    expect(normal(horario)).toBe('8:00 a. m. – 11:00 a. m.')
  })

  it('concuerda en singular y plural', () => {
    expect([textoDeCupos(1), textoDeCupos(6)]).toEqual(['1 cupo', '6 cupos'])
    expect(textoDeCuposLibres(1, 6)).toBe('Queda 1 de 6 cupos')
    expect(textoDeCuposLibres(2, 6)).toBe('Quedan 2 de 6 cupos')
    expect([textoDeFaltantes(1), textoDeFaltantes(2)]).toEqual(['Falta 1', 'Faltan 2'])
  })

  it('el turno se lee dentro de una frase', () => {
    const turno = textoDeTurno({ fecha: '2026-12-05', horaInicio: '08:00' })

    expect(normal(turno)).toBe('sábado 5 de diciembre, 8:00 a. m.')
  })
})
