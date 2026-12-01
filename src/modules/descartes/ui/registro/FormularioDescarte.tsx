import { Trash2 } from 'lucide-react'
import { Controller } from 'react-hook-form'
import { MOTIVOS_DE_DESCARTE } from '@/modules/descartes/domain/motivoDeDescarte.ts'
import { LARGO_MAXIMO_EVALUADO_POR } from '@/modules/descartes/domain/reglasDeDescarte.ts'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import { formatearCantidad, nombreDeUnidad } from '@/modules/inventario/ui/lote/textosDeLote.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoAutorizador } from '@/shared/ui/CampoAutorizador.tsx'
import { CampoSeleccion } from '@/shared/ui/CampoSeleccion.tsx'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { NOMBRE_DE_MOTIVO } from '../descarte/textosDeDescarte.ts'
import { useAutorizadores } from './useAutorizadores.ts'
import { useDescartarLote } from './useDescartarLote.ts'

const OPCIONES_DE_MOTIVO = [
  { valor: '', etiqueta: 'Elija el motivo' },
  ...MOTIVOS_DE_DESCARTE.map((motivo) => ({ valor: motivo, etiqueta: NOMBRE_DE_MOTIVO[motivo] })),
]

interface FormularioDescarteProps {
  readonly lote: Lote
  readonly alTerminar: () => void
}

function LoteADescartar({ lote }: { readonly lote: Lote }) {
  return (
    <div className="flex flex-col gap-1 rounded-md bg-surface-subtle p-3">
      <p className="text-body font-semibold wrap-break-word text-ink">{lote.insumo}</p>
      <p className="text-label text-ink-secondary">
        <span className="font-mono">{lote.codigo}</span> · Quedan{' '}
        <span className="font-mono">{formatearCantidad(lote.cantidadActual, lote.unidad)}</span>
      </p>
    </div>
  )
}

export function FormularioDescarte({ lote, alTerminar }: FormularioDescarteProps) {
  const { formulario, idPropio, enviar, enviando, error } = useDescartarLote(lote, alTerminar)
  const autorizadores = useAutorizadores()
  const { control, register, formState } = formulario
  const { errors } = formState
  const sinAutorizadores = !autorizadores.data || autorizadores.data.length === 0

  return (
    <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
      <LoteADescartar lote={lote} />
      <CampoTexto
        etiqueta="Cantidad a descartar"
        nota={`En ${nombreDeUnidad(lote.unidad)}`}
        placeholder="Ej.: 1,5"
        inputMode="decimal"
        autoComplete="off"
        className="font-mono"
        error={errors.cantidad?.message}
        {...register('cantidad')}
      />
      <CampoSeleccion
        etiqueta="Motivo"
        opciones={OPCIONES_DE_MOTIVO}
        error={errors.motivo?.message}
        {...register('motivo')}
      />
      <CampoTexto
        etiqueta="Evaluado por"
        nota="Opcional"
        ayuda="Quien revisó el alimento, por ejemplo el cocinero."
        placeholder="Ej.: Don Jairo, cocinero"
        autoComplete="off"
        maxLength={LARGO_MAXIMO_EVALUADO_POR}
        error={errors.evaluadoPor?.message}
        {...register('evaluadoPor')}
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
      {error && (
        <Alerta tipo="peligro" titulo="No se registró el descarte">
          {mensajeDeError(error)} Lo que escribió sigue aquí.
        </Alerta>
      )}
      <div className="flex flex-col gap-2 pb-6 md:flex-row-reverse md:pb-0">
        <Boton type="submit" cargando={enviando} disabled={sinAutorizadores} className="md:flex-1">
          {!enviando && <Trash2 aria-hidden="true" className="size-5" />}
          Registrar descarte
        </Boton>
        <Boton variante="secundario" disabled={enviando} onClick={alTerminar}>
          Cancelar
        </Boton>
      </div>
    </form>
  )
}
