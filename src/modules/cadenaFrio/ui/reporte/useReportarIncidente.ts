import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useDependencias } from '@/app/contextoDependencias.ts'
import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import { esEquipoNoDisponible } from '@/modules/cadenaFrio/domain/EquipoNoDisponible.ts'
import type { IncidenteDeFrio } from '@/modules/cadenaFrio/domain/IncidenteDeFrio.ts'
import type { ReporteDeIncidente } from '@/modules/cadenaFrio/domain/ReporteDeIncidente.ts'
import { useConstancia } from '@/shared/ui/constancia/contextoConstancia.ts'
import { formatearDuracion, formatearTemperatura } from '../equipo/textosDeEquipo.ts'
import { CLAVE_EQUIPOS } from '../equipos/useEquipos.ts'
import {
  aReporte,
  CAMPOS_INICIALES,
  esquemaIncidente,
  type CamposIncidente,
} from './esquemaIncidente.ts'

function describirInsumos(insumos: readonly string[]): string {
  if (insumos.length === 0) return 'Sin insumos afectados.'
  return insumos.length === 1 ? '1 insumo afectado.' : `${insumos.length} insumos afectados.`
}

function detalleDe(equipo: EquipoDeFrio, incidente: IncidenteDeFrio): string {
  const temperatura = formatearTemperatura(incidente.temperatura)
  const duracion = formatearDuracion(incidente.minutos)
  return `${equipo.nombre}: ${temperatura} desde hace ${duracion}. ${describirInsumos(incidente.insumosAfectados)}`
}

export function useReportarIncidente(equipo: EquipoDeFrio, alTerminar: () => void) {
  const { reportarIncidente } = useDependencias()
  const consultas = useQueryClient()
  const constancia = useConstancia()
  const formulario = useForm<CamposIncidente>({
    resolver: zodResolver(esquemaIncidente),
    mode: 'onTouched',
    defaultValues: CAMPOS_INICIALES,
  })

  const registro = useMutation({
    mutationFn: (reporte: ReporteDeIncidente) => reportarIncidente(reporte),
    onSuccess: (incidente) => {
      constancia.confirmar({
        titulo: 'Falla reportada',
        detalle: detalleDe(equipo, incidente),
        resumen: `Falla en ${equipo.nombre}`,
      })
      alTerminar()
    },
    onError: async (error) => {
      if (esEquipoNoDisponible(error)) {
        await consultas.invalidateQueries({ queryKey: CLAVE_EQUIPOS })
      }
    },
  })

  return {
    formulario,
    enviar: formulario.handleSubmit((campos) => registro.mutate(aReporte(campos, equipo.id))),
    enviando: registro.isPending,
    error: registro.error,
  }
}
