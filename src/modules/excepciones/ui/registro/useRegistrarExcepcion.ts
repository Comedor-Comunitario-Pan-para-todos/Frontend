import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useEffect, useRef, useState } from 'react'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { useAuth } from '@/modules/auth/index.ts'
import type { ExcepcionEntrega } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import { recientesPrimero } from '@/modules/excepciones/domain/excepcionesDelDia.ts'
import {
  estaCompleta,
  limpiarJustificacion,
} from '@/modules/excepciones/domain/reglasDeExcepcion.ts'
import { esTurnoConExcepcion } from '@/modules/excepciones/domain/TurnoConExcepcion.ts'
import { esErrorApi } from '@/shared/application/errores/ErrorApi.ts'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'
import { formatearNumeroTurno } from '@/shared/domain/formatearNumeroTurno.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { NOMBRE_DE_TIPO, textoDeCantidad } from '../excepcion/textos.ts'
import { CLAVE_EXCEPCIONES_DE_HOY } from '../excepcion/useExcepcionesDeHoy.ts'
import { camposVacios, type CamposExcepcion } from './esquemaExcepcion.ts'
import type { TurnoPorRegistrar } from './TurnoPorRegistrar.ts'

type SinRegistrar = Omit<ExcepcionEntrega, 'id' | 'registradaEn'>

/** El servidor no aceptó los datos: reintentar lo mismo no lo arregla. */
function esRechazo(error: unknown): boolean {
  return esErrorApi(error) && (error.tipo === 'validacion' || error.tipo === 'no-encontrado')
}

/** Registra la excepción de un turno: la ventana, el guardado y lo que se avisa después. */
export function useRegistrarExcepcion(turno: TurnoPorRegistrar) {
  const { registrarExcepcion } = useDependencias()
  const { usuario } = useAuth()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const [abierta, setAbierta] = useState(false)
  const hayAvisoDeFallo = useRef(false)

  // Cuando registra la Coordinadora, ella misma es quien autoriza.
  const idPropio = usuario?.rol === 'COORDINADORA' ? usuario.id : null
  // Lo último que se intentó guardar: si falla, al volver a abrir sigue escrito.
  const [borrador, setBorrador] = useState<CamposExcepcion>(() => camposVacios(idPropio ?? ''))

  const registro = useMutation({
    mutationFn: (excepcion: SinRegistrar) =>
      registrarExcepcion({
        idTurno: excepcion.turno.id,
        tipo: excepcion.tipo,
        cantidad: excepcion.cantidad,
        justificacion: excepcion.justificacion,
        idAutorizador: excepcion.autorizadaPor.id,
      }),
    onSuccess: (asignado, excepcion) => {
      const guardada: ExcepcionEntrega = { ...excepcion, ...asignado }
      consultas.setQueryData<ExcepcionEntrega[]>(
        CLAVE_EXCEPCIONES_DE_HOY,
        (lista) => lista && recientesPrimero([guardada, ...lista]),
      )
      setAbierta(false)
      const entrega = `${NOMBRE_DE_TIPO[guardada.tipo].toLowerCase()}, ${textoDeCantidad(guardada)}`
      constancia.confirmar({
        titulo: 'Excepción registrada',
        detalle: `${turno.nombreCompleto}: ${entrega}. Autorizó ${guardada.autorizadaPor.nombreCompleto}.`,
        resumen: `Excepción del turno ${formatearNumeroTurno(turno.numero)} registrada`,
      })
    },
    onError: (error, excepcion) => {
      if (esRechazo(error)) {
        setAbierta(true)
        return
      }
      // La Constancia no se ve detrás de la ventana.
      setAbierta(false)
      if (esTurnoConExcepcion(error)) return
      hayAvisoDeFallo.current = true
      constancia.avisarFallo({
        titulo: 'No se guardó la excepción',
        detalle: `Lo que escribió se conserva. ${mensajeDeError(error)}`,
        reintentar: () => guardar(excepcion),
      })
    },
    // Otros voluntarios también registran: se vuelve a pedir la lista para verlas.
    onSettled: () => consultas.invalidateQueries({ queryKey: CLAVE_EXCEPCIONES_DE_HOY }),
  })

  function guardar(excepcion: SinRegistrar) {
    hayAvisoDeFallo.current = false
    registro.mutate(excepcion)
  }

  /** Su «Reintentar» guardaría lo anterior: deja de servir si se vuelve a abrir o se sale. */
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

  return {
    abierta,
    borrador,
    idPropio,
    guardando: registro.isPending,
    rechazo: esRechazo(registro.error) ? mensajeDeError(registro.error) : null,
    /** Alguien más registró la del mismo turno antes de que esta se guardara. */
    yaTenia: esTurnoConExcepcion(registro.error),
    abrir: () => {
      retirarAvisoDeFallo()
      registro.reset()
      setAbierta(true)
    },
    cerrar: () => {
      if (!registro.isPending) setAbierta(false)
    },
    alEditar: () => {
      if (registro.isError) registro.reset()
    },
    guardar: (campos: CamposExcepcion, autorizador: Autorizador) => {
      if (!estaCompleta(campos)) return
      setBorrador(campos)
      guardar({
        turno: { id: turno.id, numero: turno.numero, nombreCompleto: turno.nombreCompleto },
        tipo: campos.tipo,
        cantidad: campos.cantidad,
        justificacion: limpiarJustificacion(campos.justificacion),
        autorizadaPor: autorizador,
      })
    },
  }
}
