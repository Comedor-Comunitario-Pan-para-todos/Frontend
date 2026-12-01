import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { useNavigate } from 'react-router'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { DatosDeConvocatoria } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { esConvocatoriaRepetida } from '@/modules/convocatorias/domain/ConvocatoriaRepetida.ts'
import {
  sePuedePublicar,
  type BorradorDeConvocatoria,
} from '@/modules/convocatorias/domain/reglasDeConvocatoria.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'
import { MOMENTO_DE_FRANJA, textoDeCupos, textoDeFecha } from '../convocatoria/textos.ts'
import { CAMPOS_VACIOS, esquemaConvocatoria } from './esquemaConvocatoria.ts'

/**
 * El formulario ya valida los datos: un 400 es un desacuerdo con el servidor. No se arregla
 * reintentando y su mensaje es técnico.
 */
function esRechazoDelServidor(error: unknown): boolean {
  return esErrorApi(error) && error.tipo === 'validacion'
}

/** El formulario para publicar, la confirmación y lo que se avisa después. */
export function usePublicarConvocatoria() {
  const { publicarConvocatoria } = useDependencias()
  const consultas = useQueryClient()
  const navegar = useNavigate()
  const constancia = useConstancia()
  const [porConfirmar, setPorConfirmar] = useState<DatosDeConvocatoria | null>(null)
  const hayAvisoDeFallo = useRef(false)

  const formulario = useForm<BorradorDeConvocatoria>({
    resolver: zodResolver(esquemaConvocatoria),
    mode: 'onTouched',
    defaultValues: CAMPOS_VACIOS,
  })

  const publicacion = useMutation({
    mutationFn: (datos: DatosDeConvocatoria) => publicarConvocatoria(datos),
    onSuccess: async ({ fecha, franja, cupos }) => {
      const turno = `${textoDeFecha(fecha)} ${MOMENTO_DE_FRANJA[franja]}`
      constancia.confirmar({
        titulo: 'Convocatoria publicada',
        detalle: `${turno}: ${textoDeCupos(cupos)}.`,
        resumen: `${textoDeFecha(fecha)}: ${textoDeCupos(cupos)}`,
      })
      await consultas.invalidateQueries({ queryKey: CLAVE_CONVOCATORIAS })
      await navegar('/convocatorias', { replace: true })
    },
    onError: (error, datos) => {
      if (esConvocatoriaRepetida(error) || esRechazoDelServidor(error)) return
      hayAvisoDeFallo.current = true
      constancia.avisarFallo({
        titulo: 'No se publicó la convocatoria',
        detalle: `Lo que escribió se conserva. ${mensajeDeError(error)}`,
        reintentar: () => publicar(datos),
      })
    },
  })

  function publicar(datos: DatosDeConvocatoria) {
    hayAvisoDeFallo.current = false
    publicacion.mutate(datos)
  }

  /** Su «Reintentar» publicaría lo que se confirmó antes: deja de servir si se edita o se sale. */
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

  function pedirConfirmacion(campos: BorradorDeConvocatoria) {
    if (sePuedePublicar(campos, fechaDeHoy())) setPorConfirmar(campos)
  }

  return {
    formulario,
    revisar: formulario.handleSubmit(pedirConfirmacion),
    alEditar: () => {
      if (publicacion.isError) publicacion.reset()
      retirarAvisoDeFallo()
    },
    publicando: publicacion.isPending,
    /** El turno que ya estaba publicado, si por eso no se pudo publicar. */
    repetida: esConvocatoriaRepetida(publicacion.error) ? publicacion.variables : null,
    avisarRechazo: esRechazoDelServidor(publicacion.error),
    porConfirmar,
    confirmar: () => {
      if (porConfirmar === null) return
      setPorConfirmar(null)
      publicar(porConfirmar)
    },
    volverARevisar: () => setPorConfirmar(null),
  }
}
