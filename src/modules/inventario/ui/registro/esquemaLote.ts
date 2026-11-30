import { z } from 'zod'
import { esCategoriaDeInsumo } from '@/modules/inventario/domain/categoriaDeInsumo.ts'
import {
  erroresDeFechas,
  type ErrorFechaRecepcion,
  type ErrorFechaVencimiento,
} from '@/modules/inventario/domain/fechasDeLote.ts'
import type { NuevoLote } from '@/modules/inventario/domain/NuevoLote.ts'
import { UNIDADES_DE_MEDIDA } from '@/modules/inventario/domain/unidadDeMedida.ts'

export const MAXIMO_INSUMO = 150
export const MAXIMO_CODIGO = 60
export const MAXIMO_DONANTE = 150
export const MAXIMO_OBSERVACIONES = 500
const MINIMO_INSUMO = 2
const CANTIDAD = /^\d{1,9}([.,]\d{1,3})?$/

const MENSAJE_RECEPCION: Record<ErrorFechaRecepcion, string> = {
  vacia: 'Escriba la fecha en que llegó el insumo.',
  invalida: 'Revise la fecha de recepción.',
  futura: 'La fecha de recepción no puede ser posterior a hoy.',
}

const MENSAJE_VENCIMIENTO: Record<ErrorFechaVencimiento, string> = {
  vacia: 'Escriba la fecha de vencimiento del empaque.',
  invalida: 'Revise la fecha de vencimiento.',
  'no-posterior-a-recepcion': 'El vencimiento debe ser posterior a la fecha de recepción.',
}

function aNumero(cantidad: string): number {
  return Number(cantidad.trim().replace(',', '.'))
}

function errorDeInsumo(insumo: string): string | undefined {
  const limpio = insumo.trim()
  if (limpio === '') return 'Escriba el nombre del insumo.'
  if (limpio.length < MINIMO_INSUMO) return `El nombre debe tener al menos ${MINIMO_INSUMO} letras.`
  return undefined
}

function errorDeCantidad(cantidad: string): string | undefined {
  const limpia = cantidad.trim()
  if (limpia === '') return 'Escriba cuánto llegó.'
  if (!CANTIDAD.test(limpia)) return 'Escriba solo números, con máximo 3 decimales. Ej.: 12,5'
  if (aNumero(limpia) <= 0) return 'La cantidad debe ser mayor que cero.'
  return undefined
}

export function crearEsquemaLote(hoy: string) {
  return z
    .object({
      insumo: z.string(),
      categoria: z.string(),
      cantidad: z.string(),
      unidad: z.enum(UNIDADES_DE_MEDIDA),
      fechaRecepcion: z.string(),
      fechaVencimiento: z.string(),
      codigo: z.string(),
      donante: z.string(),
      observaciones: z.string(),
    })
    .superRefine((campos, contexto) => {
      function marcarError(campo: keyof typeof campos, mensaje: string | undefined) {
        if (mensaje) contexto.addIssue({ code: 'custom', path: [campo], message: mensaje })
      }

      marcarError('insumo', errorDeInsumo(campos.insumo))
      if (!esCategoriaDeInsumo(campos.categoria)) {
        marcarError('categoria', 'Elija la categoría del insumo.')
      }
      marcarError('cantidad', errorDeCantidad(campos.cantidad))

      const fechas = erroresDeFechas(campos, hoy)
      if (fechas.fechaRecepcion) {
        marcarError('fechaRecepcion', MENSAJE_RECEPCION[fechas.fechaRecepcion])
      }
      if (fechas.fechaVencimiento) {
        marcarError('fechaVencimiento', MENSAJE_VENCIMIENTO[fechas.fechaVencimiento])
      }
    })
}

export type CamposLote = z.infer<ReturnType<typeof crearEsquemaLote>>

export function camposIniciales(hoy: string): CamposLote {
  return {
    insumo: '',
    categoria: '',
    cantidad: '',
    unidad: 'KG',
    fechaRecepcion: hoy,
    fechaVencimiento: '',
    codigo: '',
    donante: '',
    observaciones: '',
  }
}

export function aNuevoLote(campos: CamposLote): NuevoLote {
  return { ...campos, cantidad: aNumero(campos.cantidad) }
}
