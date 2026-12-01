import { z } from 'zod'
import type { DatosDeDescarte } from '@/modules/descartes/domain/DatosDeDescarte.ts'
import { esMotivoDeDescarte } from '@/modules/descartes/domain/motivoDeDescarte.ts'
import { erroresDeDescarte } from '@/modules/descartes/domain/reglasDeDescarte.ts'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import { formatearCantidad } from '@/modules/inventario/ui/lote/textosDeLote.ts'

const CANTIDAD = /^\d{1,9}([.,]\d{1,2})?$/

function aNumero(cantidad: string): number {
  return Number(cantidad.trim().replace(',', '.'))
}

export function crearEsquemaDescarte(lote: Pick<Lote, 'cantidadActual' | 'unidad'>) {
  return z
    .object({
      cantidad: z.string(),
      motivo: z.string(),
      evaluadoPor: z.string(),
      idAutorizador: z.string(),
    })
    .superRefine((campos, contexto) => {
      function avisar(campo: keyof typeof campos, message: string) {
        contexto.addIssue({ code: 'custom', path: [campo], message })
      }

      const cantidad = campos.cantidad.trim()
      const errores = erroresDeDescarte(
        { ...campos, idLote: '', cantidad: aNumero(cantidad) },
        lote.cantidadActual,
      )

      if (cantidad === '') avisar('cantidad', 'Escriba cuánto se descarta.')
      else if (!CANTIDAD.test(cantidad)) {
        avisar('cantidad', 'Escriba solo números, con máximo 2 decimales. Ej.: 1,5')
      } else if (errores.cantidad === 'supera-existencia') {
        avisar(
          'cantidad',
          `Solo quedan ${formatearCantidad(lote.cantidadActual, lote.unidad)} en este lote.`,
        )
      } else if (errores.cantidad) avisar('cantidad', 'La cantidad debe ser mayor que cero.')

      if (errores.motivo) avisar('motivo', 'Elija el motivo del descarte.')
      if (errores.evaluadoPor) avisar('evaluadoPor', 'El nombre es muy largo.')
      if (errores.autorizador) avisar('idAutorizador', 'Elija quién autorizó el descarte.')
    })
}

export type CamposDescarte = z.infer<ReturnType<typeof crearEsquemaDescarte>>

export function camposIniciales(idAutorizador: string): CamposDescarte {
  return { cantidad: '', motivo: '', evaluadoPor: '', idAutorizador }
}

export function aDatosDeDescarte(campos: CamposDescarte, idLote: string): DatosDeDescarte {
  if (!esMotivoDeDescarte(campos.motivo)) throw new Error(`Motivo sin elegir: ${campos.motivo}`)
  return {
    idLote,
    cantidad: aNumero(campos.cantidad),
    motivo: campos.motivo,
    evaluadoPor: campos.evaluadoPor,
    idAutorizador: campos.idAutorizador,
  }
}
