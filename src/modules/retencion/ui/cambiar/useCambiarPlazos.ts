import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useForm, useWatch } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useDependencias } from '@/app/contextoDependencias.ts'
import {
  sensiblesDuranMas,
  sonIguales,
  type PlazosRetencion,
} from '@/modules/retencion/domain/PlazosRetencion.ts'
import type { PoliticaRetencion } from '@/modules/retencion/domain/Retencion.ts'
import { textoDePlazo } from '@/modules/retencion/ui/retencion/textos.ts'
import { CLAVE_RETENCION } from '@/modules/retencion/ui/retencion/useRetencion.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { aCampos, aPlazos, esquemaPlazos, type CamposPlazos } from './esquemaPlazos.ts'

/**
 * El formulario ya valida los plazos: un 400 es un desacuerdo con el servidor. No se arregla
 * reintentando y su mensaje es técnico.
 */
function esRechazoDelServidor(error: unknown): boolean {
  return esErrorApi(error) && error.tipo === 'validacion'
}

/** Define los plazos por primera vez (`politica` en `null`) o cambia los vigentes. */
export function useCambiarPlazos(politica: PoliticaRetencion | null) {
  const { definirPlazos } = useDependencias()
  const consultas = useQueryClient()
  const navegar = useNavigate()
  const constancia = useConstancia()
  const [porConfirmar, setPorConfirmar] = useState<PlazosRetencion | null>(null)
  const [revisoSinCambios, setRevisoSinCambios] = useState(false)
  const hayAvisoDeFallo = useRef(false)

  const formulario = useForm<CamposPlazos>({
    resolver: zodResolver(esquemaPlazos),
    mode: 'onTouched',
    defaultValues: aCampos(politica),
  })
  const [basicos, sensibles] = useWatch({
    control: formulario.control,
    name: ['basicos', 'sensibles'],
  })
  const plazos = aPlazos({ basicos, sensibles })

  const cambio = useMutation({
    mutationFn: (nuevos: PlazosRetencion) => definirPlazos(nuevos),
    onSuccess: async (guardada) => {
      const deBasicos = textoDePlazo(guardada.diasBasicos)
      const deSensibles = textoDePlazo(guardada.diasSensibles)
      constancia.confirmar({
        titulo: 'Plazos guardados',
        detalle: `Datos básicos: ${deBasicos}. Datos sensibles: ${deSensibles}.`,
        resumen: `Básicos ${deBasicos}, sensibles ${deSensibles}`,
      })
      await consultas.invalidateQueries({ queryKey: CLAVE_RETENCION })
      await navegar('/reportes/retencion', { replace: true })
    },
    onError: (error, nuevos) => {
      if (esRechazoDelServidor(error)) return
      hayAvisoDeFallo.current = true
      constancia.avisarFallo({
        titulo: 'No se guardó el cambio',
        detalle: `Los plazos siguen como estaban. ${mensajeDeError(error)}`,
        reintentar: () => guardar(nuevos),
      })
    },
  })

  function guardar(nuevos: PlazosRetencion) {
    hayAvisoDeFallo.current = false
    cambio.mutate(nuevos)
  }

  /** Su «Reintentar» guardaría lo que se confirmó antes: deja de servir si se edita o se sale. */
  function retirarAvisoDeFallo() {
    if (!hayAvisoDeFallo.current) return
    hayAvisoDeFallo.current = false
    constancia.cerrar()
  }

  const retirarAlSalir = useRef(retirarAvisoDeFallo)
  useEffect(() => {
    retirarAlSalir.current = retirarAvisoDeFallo
  })
  useEffect(() => () => retirarAlSalir.current(), [])

  function pedirConfirmacion(campos: CamposPlazos) {
    const nuevos = aPlazos(campos)
    if (nuevos === null) return
    const sinCambios = politica !== null && sonIguales(nuevos, politica)
    setRevisoSinCambios(sinCambios)
    if (!sinCambios) setPorConfirmar(nuevos)
  }

  return {
    formulario,
    enviar: formulario.handleSubmit(pedirConfirmacion),
    alEditar: () => {
      setRevisoSinCambios(false)
      if (cambio.isError) cambio.reset()
      retirarAvisoDeFallo()
    },
    guardando: cambio.isPending,
    avisarSensibles: plazos !== null && sensiblesDuranMas(plazos),
    avisarSinCambios: revisoSinCambios,
    avisarRechazo: esRechazoDelServidor(cambio.error),
    porConfirmar,
    confirmar: () => {
      if (porConfirmar === null) return
      setPorConfirmar(null)
      guardar(porConfirmar)
    },
    cancelar: () => setPorConfirmar(null),
  }
}
