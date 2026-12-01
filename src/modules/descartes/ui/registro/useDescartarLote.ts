import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { useAuth } from '@/modules/auth/index.ts'
import type { DatosDeDescarte } from '@/modules/descartes/domain/DatosDeDescarte.ts'
import { esExistenciaInsuficiente } from '@/modules/descartes/domain/ExistenciaInsuficiente.ts'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import { formatearCantidad } from '@/modules/inventario/ui/lote/textosDeLote.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { NOMBRE_DE_MOTIVO } from '../descarte/textosDeDescarte.ts'
import {
  aDatosDeDescarte,
  camposIniciales,
  crearEsquemaDescarte,
  type CamposDescarte,
} from './esquemaDescarte.ts'

export function useDescartarLote(lote: Lote, alTerminar: () => void) {
  const { registrarDescarte } = useDependencias()
  const { usuario } = useAuth()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const idPropio = usuario?.rol === 'COORDINADORA' ? usuario.id : null
  const [esquema] = useState(() => crearEsquemaDescarte(lote))
  const formulario = useForm<CamposDescarte>({
    resolver: zodResolver(esquema),
    mode: 'onTouched',
    defaultValues: camposIniciales(idPropio ?? ''),
  })

  const registro = useMutation({
    mutationFn: (datos: DatosDeDescarte) => registrarDescarte(datos, lote.cantidadActual),
    onSuccess: async (descarte) => {
      const cantidad = formatearCantidad(descarte.cantidad, descarte.lote.unidad)
      constancia.confirmar({
        titulo: 'Descarte registrado',
        detalle: `${descarte.lote.insumo}: ${cantidad}. ${NOMBRE_DE_MOTIVO[descarte.motivo]}. Autorizó ${descarte.autorizadoPor.nombreCompleto}.`,
        resumen: `Descarte de ${descarte.lote.insumo}`,
      })
      alTerminar()
      await Promise.all([
        consultas.invalidateQueries({ queryKey: ['inventario'] }),
        consultas.invalidateQueries({ queryKey: ['descartes'] }),
      ])
    },
    onError: async (error) => {
      if (!esExistenciaInsuficiente(error)) return
      formulario.setError(
        'cantidad',
        {
          message:
            'Otra persona descontó de este lote. Cierre y vuelva a abrirlo para ver lo que queda.',
        },
        { shouldFocus: true },
      )
      await consultas.invalidateQueries({ queryKey: ['inventario'] })
    },
  })

  return {
    formulario,
    idPropio,
    enviar: formulario.handleSubmit((campos) => registro.mutate(aDatosDeDescarte(campos, lote.id))),
    enviando: registro.isPending,
    error: esExistenciaInsuficiente(registro.error) ? null : registro.error,
  }
}
