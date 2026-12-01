import { ThermometerSnowflake } from 'lucide-react'
import { Controller, useController } from 'react-hook-form'
import type { EquipoDeFrio } from '@/modules/cadenaFrio/domain/EquipoDeFrio.ts'
import { esEquipoNoDisponible } from '@/modules/cadenaFrio/domain/EquipoNoDisponible.ts'
import { LARGO_MAXIMO_ACCION } from '@/modules/cadenaFrio/domain/reglasDeIncidente.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoAreaTexto } from '@/shared/ui/CampoAreaTexto.tsx'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { CampoInsumosAfectados } from './CampoInsumosAfectados.tsx'
import { CampoTiempoTranscurrido } from './CampoTiempoTranscurrido.tsx'
import { EquipoReportado } from './EquipoReportado.tsx'
import { useReportarIncidente } from './useReportarIncidente.ts'

interface FormularioIncidenteProps {
  readonly equipo: EquipoDeFrio
  readonly alTerminar: () => void
}

export function FormularioIncidente({ equipo, alTerminar }: FormularioIncidenteProps) {
  const { formulario, enviar, enviando, error } = useReportarIncidente(equipo, alTerminar)
  const { control, register, formState } = formulario
  const { errors } = formState
  const insumos = useController({ control, name: 'insumos' })
  const escrito = useController({ control, name: 'insumoEscrito' })

  return (
    <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
      <EquipoReportado equipo={equipo} />
      <CampoTexto
        etiqueta="Temperatura que marca"
        nota="En °C"
        ayuda="Si está bajo cero, escriba el signo menos. Ej.: -5"
        placeholder="Ej.: 12"
        autoComplete="off"
        className="font-mono"
        error={errors.temperatura?.message}
        {...register('temperatura')}
      />
      <CampoTiempoTranscurrido
        horas={register('horas')}
        minutos={register('minutos')}
        error={errors.horas?.message ?? errors.minutos?.message}
      />
      <CampoInsumosAfectados
        insumos={insumos.field.value}
        alCambiarInsumos={insumos.field.onChange}
        escrito={escrito.field.value}
        alCambiarEscrito={escrito.field.onChange}
        error={errors.insumos?.message}
      />
      <Controller
        control={control}
        name="accionCorrectiva"
        render={({ field }) => (
          <CampoAreaTexto
            {...field}
            etiqueta="¿Qué hizo para proteger los alimentos?"
            ayuda="Ej.: Pasé la leche y el queso a la nevera de bebidas."
            maxLength={LARGO_MAXIMO_ACCION}
            error={errors.accionCorrectiva?.message}
          />
        )}
      />
      {error &&
        (esEquipoNoDisponible(error) ? (
          <Alerta tipo="peligro" titulo="Este equipo ya no recibe reportes">
            Lo desactivaron o ya no existe. Cierre y avise a coordinación.
          </Alerta>
        ) : (
          <Alerta tipo="peligro" titulo="No se envió el reporte">
            {mensajeDeError(error)} Lo que escribió sigue aquí.
          </Alerta>
        ))}
      <div className="flex flex-col gap-2 pb-6 md:flex-row-reverse md:pb-0">
        <Boton type="submit" cargando={enviando} className="md:flex-1">
          {!enviando && <ThermometerSnowflake aria-hidden="true" className="size-5" />}
          Enviar reporte
        </Boton>
        <Boton variante="secundario" disabled={enviando} onClick={alTerminar}>
          Cancelar
        </Boton>
      </div>
    </form>
  )
}
