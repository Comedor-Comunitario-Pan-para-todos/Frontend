import { Controller } from 'react-hook-form'
import { FRANJAS } from '@/modules/convocatorias/domain/Convocatoria.ts'
import { CUPOS_MINIMOS } from '@/modules/convocatorias/domain/reglasDeConvocatoria.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoCantidad } from '@/shared/ui/CampoCantidad.tsx'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'
import { SelectorOpciones } from '@/shared/ui/SelectorOpciones.tsx'
import {
  enFrase,
  MOMENTO_DE_FRANJA,
  NOMBRE_DE_FRANJA,
  textoDeFecha,
} from '../convocatoria/textos.ts'
import { ConfirmarPublicacionDialog } from './ConfirmarPublicacionDialog.tsx'
import { usePublicarConvocatoria } from './usePublicarConvocatoria.ts'

const OPCIONES_FRANJA = FRANJAS.map((valor) => ({ valor, etiqueta: NOMBRE_DE_FRANJA[valor] }))

export function FormularioConvocatoria() {
  const publicacion = usePublicarConvocatoria()
  const { repetida } = publicacion
  const {
    register,
    control,
    trigger,
    getValues,
    formState: { errors },
  } = publicacion.formulario

  return (
    <>
      <form
        noValidate
        onSubmit={(evento) => void publicacion.revisar(evento)}
        onChange={publicacion.alEditar}
        className="flex flex-col gap-4"
      >
        <CampoTexto
          {...register('fecha')}
          etiqueta="Fecha"
          type="date"
          min={fechaDeHoy()}
          error={errors.fecha?.message}
        />
        <SelectorOpciones
          {...register('franja')}
          etiqueta="Franja"
          opciones={OPCIONES_FRANJA}
          enColumna
          error={errors.franja?.message}
        />
        <div className="grid grid-cols-2 gap-3">
          <CampoTexto
            {...register('horaInicio', {
              // La de fin depende de esta: se vuelve a revisar lo que ya se eligió.
              onChange: () => {
                if (getValues('horaFin') !== '') void trigger('horaFin')
              },
            })}
            etiqueta="Hora de inicio"
            type="time"
            error={errors.horaInicio?.message}
            className="font-mono"
          />
          <CampoTexto
            {...register('horaFin')}
            etiqueta="Hora de fin"
            type="time"
            error={errors.horaFin?.message}
            className="font-mono"
          />
        </div>
        <Controller
          control={control}
          name="cupos"
          render={({ field }) => (
            <CampoCantidad
              etiqueta="Cupos: cuántos voluntarios necesita"
              minimo={CUPOS_MINIMOS}
              valor={field.value}
              alCambiar={(cupos) => {
                field.onChange(cupos)
                publicacion.alEditar()
              }}
            />
          )}
        />

        {repetida && (
          <Alerta tipo="aviso" titulo="Ya hay una convocatoria para ese turno">
            El {enFrase(textoDeFecha(repetida.fecha))} {MOMENTO_DE_FRANJA[repetida.franja]} ya está
            publicado. Elija otra fecha u otra franja.
          </Alerta>
        )}
        {publicacion.avisarRechazo && (
          <Alerta tipo="peligro" titulo="No se publicó la convocatoria">
            El servidor no aceptó los datos; avísele a quien administra la aplicación.
          </Alerta>
        )}

        <Boton
          type="submit"
          cargando={publicacion.publicando}
          className="w-full md:w-auto md:self-end"
        >
          Revisar convocatoria
        </Boton>
      </form>

      <ConfirmarPublicacionDialog
        datos={publicacion.porConfirmar}
        alConfirmar={publicacion.confirmar}
        alCancelar={publicacion.volverARevisar}
      />
    </>
  )
}
