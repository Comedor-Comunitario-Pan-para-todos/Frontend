import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { TIPOS_DE_EXCEPCION } from '@/modules/excepciones/domain/ExcepcionEntrega.ts'
import {
  CANTIDAD_MINIMA,
  LARGO_MAXIMO_JUSTIFICACION,
} from '@/modules/excepciones/domain/reglasDeExcepcion.ts'
import type { Autorizador } from '@/shared/domain/Autorizador.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoAutorizador } from '@/shared/ui/CampoAutorizador.tsx'
import { CampoCantidad } from '@/shared/ui/CampoCantidad.tsx'
import { CampoAreaTexto } from '@/shared/ui/CampoAreaTexto.tsx'
import { SelectorOpciones } from '@/shared/ui/SelectorOpciones.tsx'
import { NOMBRE_DE_TIPO } from '../excepcion/textos.ts'
import { esquemaExcepcion, type CamposExcepcion } from './esquemaExcepcion.ts'
import { useAutorizadores } from './useAutorizadores.ts'

interface FormularioExcepcionProps {
  readonly inicial: CamposExcepcion
  readonly idPropio: string | null
  readonly guardando: boolean
  /** Por qué el servidor no aceptó los datos, cuando reintentar no lo arregla. */
  readonly rechazo: string | null
  readonly alGuardar: (campos: CamposExcepcion, autorizador: Autorizador) => void
  readonly alEditar: () => void
  readonly alCancelar: () => void
}

const OPCIONES_DE_TIPO = TIPOS_DE_EXCEPCION.map((tipo) => ({
  valor: tipo,
  etiqueta: NOMBRE_DE_TIPO[tipo],
}))

export function FormularioExcepcion({
  inicial,
  idPropio,
  guardando,
  rechazo,
  alGuardar,
  alEditar,
  alCancelar,
}: FormularioExcepcionProps) {
  const autorizadores = useAutorizadores()
  const { control, register, handleSubmit, formState } = useForm<CamposExcepcion>({
    resolver: zodResolver(esquemaExcepcion),
    defaultValues: inicial,
  })
  const { errors } = formState
  const sinAutorizadores = !autorizadores.data || autorizadores.data.length === 0

  const enviar = handleSubmit((campos) => {
    const autorizador = autorizadores.data?.find(({ id }) => id === campos.idAutorizador)
    if (autorizador) alGuardar(campos, autorizador)
  })

  return (
    <form
      noValidate
      onSubmit={(evento) => void enviar(evento)}
      onChange={alEditar}
      className="flex flex-col gap-4"
    >
      <SelectorOpciones
        enColumna
        etiqueta="¿Qué se entrega?"
        opciones={OPCIONES_DE_TIPO}
        error={errors.tipo?.message}
        {...register('tipo')}
      />
      <Controller
        control={control}
        name="cantidad"
        render={({ field }) => (
          <CampoCantidad
            etiqueta="Cantidad"
            minimo={CANTIDAD_MINIMA}
            valor={field.value}
            alCambiar={field.onChange}
          />
        )}
      />
      <Controller
        control={control}
        name="justificacion"
        render={({ field }) => (
          <CampoAreaTexto
            {...field}
            etiqueta="Justificación"
            placeholder="Ej.: cuida a un familiar que no puede venir"
            ayuda="Solo lo necesario, sin datos de salud ni documentos."
            maxLength={LARGO_MAXIMO_JUSTIFICACION}
            error={errors.justificacion?.message}
          />
        )}
      />
      <Controller
        control={control}
        name="idAutorizador"
        render={({ field }) => (
          <CampoAutorizador
            {...field}
            consulta={autorizadores}
            idPropio={idPropio}
            error={errors.idAutorizador?.message}
          />
        )}
      />
      {rechazo !== null && (
        <Alerta tipo="peligro" titulo="No se guardó la excepción">
          {rechazo}
        </Alerta>
      )}
      <div className="flex flex-col gap-3 pb-6 md:flex-row-reverse md:pb-0">
        <Boton type="submit" cargando={guardando} disabled={sinAutorizadores} className="md:flex-1">
          Guardar excepción
        </Boton>
        <Boton variante="secundario" disabled={guardando} onClick={alCancelar}>
          Cancelar
        </Boton>
      </div>
    </form>
  )
}
