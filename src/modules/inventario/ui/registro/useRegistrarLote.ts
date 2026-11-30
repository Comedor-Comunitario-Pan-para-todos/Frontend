import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { esCodigoDeLoteEnUso } from '@/modules/inventario/domain/CodigoDeLoteEnUso.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { formatearCantidad, formatearFecha } from '../lote/textosDeLote.ts'
import { aNuevoLote, camposIniciales, crearEsquemaLote, type CamposLote } from './esquemaLote.ts'

export function useRegistrarLote(alTerminar: () => void) {
  const { registrarLote } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const [hoy] = useState(fechaDeHoy)
  const [esquema] = useState(() => crearEsquemaLote(hoy))
  const formulario = useForm<CamposLote>({
    resolver: zodResolver(esquema),
    mode: 'onTouched',
    defaultValues: camposIniciales(hoy),
  })

  const registro = useMutation({
    mutationFn: registrarLote,
    onSuccess: async (lote) => {
      constancia.confirmar({
        titulo: 'Lote registrado',
        detalle: `${lote.insumo} · ${formatearCantidad(lote.cantidadActual, lote.unidad)}. Código ${lote.codigo}, vence el ${formatearFecha(lote.fechaVencimiento)}.`,
        resumen: `${lote.insumo} · ${lote.codigo}`,
      })
      alTerminar()
      await consultas.invalidateQueries({ queryKey: ['inventario'] })
    },
    onError: (error) => {
      if (esCodigoDeLoteEnUso(error)) {
        formulario.setError(
          'codigo',
          { message: 'Ya hay un lote con este código. Escriba otro o déjelo vacío.' },
          { shouldFocus: true },
        )
      }
    },
  })

  return {
    formulario,
    hoy,
    enviar: formulario.handleSubmit((campos) => registro.mutate(aNuevoLote(campos))),
    enviando: registro.isPending,
    error: esCodigoDeLoteEnUso(registro.error) ? null : registro.error,
  }
}
