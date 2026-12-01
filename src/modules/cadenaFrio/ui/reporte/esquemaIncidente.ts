import { z } from 'zod'
import type { ReporteDeIncidente } from '@/modules/cadenaFrio/domain/ReporteDeIncidente.ts'
import {
  erroresDeIncidente,
  limpiarReporte,
  MAXIMO_DE_INSUMOS,
  TEMPERATURA_MAXIMA,
  TEMPERATURA_MINIMA,
} from '@/modules/cadenaFrio/domain/reglasDeIncidente.ts'

const TEMPERATURA = /^-?\d{1,3}([.,]\d)?$/
const HORAS = /^\d{1,4}$/
const MINUTOS = /^\d{1,2}$/
const MINUTOS_POR_HORA = 60

export const esquemaIncidente = z
  .object({
    temperatura: z.string(),
    horas: z.string(),
    minutos: z.string(),
    insumos: z.array(z.string()),
    insumoEscrito: z.string(),
    accionCorrectiva: z.string(),
  })
  .superRefine((campos, contexto) => {
    function avisar(campo: keyof typeof campos, message: string) {
      contexto.addIssue({ code: 'custom', path: [campo], message })
    }

    const temperatura = campos.temperatura.trim()
    const horas = campos.horas.trim()
    const minutos = campos.minutos.trim()
    const errores = erroresDeIncidente(limpiarReporte(aReporte(campos, 'equipo')))

    if (temperatura === '') avisar('temperatura', 'Escriba la temperatura que marca el equipo.')
    else if (!TEMPERATURA.test(temperatura)) {
      avisar('temperatura', 'Escriba solo números, con un decimal como máximo. Ej.: -5 o 8,5')
    } else if (errores.temperatura) {
      avisar(
        'temperatura',
        `Escriba una temperatura entre ${TEMPERATURA_MINIMA} y ${TEMPERATURA_MAXIMA} °C.`,
      )
    }

    if (horas === '' && minutos === '') {
      avisar('horas', 'Escriba hace cuánto falla. Si acaba de pasar, escriba 0 minutos.')
    }
    if (horas !== '' && !HORAS.test(horas)) avisar('horas', 'Escriba las horas en números.')
    if (minutos !== '' && (!MINUTOS.test(minutos) || Number(minutos) >= MINUTOS_POR_HORA)) {
      avisar('minutos', 'Escriba de 0 a 59 minutos.')
    }

    if (errores.insumos === 'demasiados') {
      avisar('insumos', `Puede anotar hasta ${MAXIMO_DE_INSUMOS} insumos.`)
    }
    if (errores.accionCorrectiva === 'vacia') {
      avisar('accionCorrectiva', 'Cuente qué hizo para proteger los alimentos.')
    }
  })

export type CamposIncidente = z.infer<typeof esquemaIncidente>

export const CAMPOS_INICIALES: CamposIncidente = {
  temperatura: '',
  horas: '',
  minutos: '',
  insumos: [],
  insumoEscrito: '',
  accionCorrectiva: '',
}

function aNumero(texto: string): number {
  return Number(texto.trim().replace(',', '.'))
}

export function aReporte(campos: CamposIncidente, idEquipo: string): ReporteDeIncidente {
  return {
    idEquipo,
    temperatura: aNumero(campos.temperatura),
    minutos: aNumero(campos.horas || '0') * MINUTOS_POR_HORA + aNumero(campos.minutos || '0'),
    insumosAfectados: [...campos.insumos, campos.insumoEscrito],
    accionCorrectiva: campos.accionCorrectiva,
  }
}
