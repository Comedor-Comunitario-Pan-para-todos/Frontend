import { PackagePlus } from 'lucide-react'
import { CATEGORIAS_DE_INSUMO } from '@/modules/inventario/domain/categoriaDeInsumo.ts'
import type { UnidadDeMedida } from '@/modules/inventario/domain/unidadDeMedida.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CampoAreaTexto } from '@/shared/ui/CampoAreaTexto.tsx'
import { CampoSeleccion } from '@/shared/ui/CampoSeleccion.tsx'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { SelectorOpciones } from '@/shared/ui/SelectorOpciones.tsx'
import {
  MAXIMO_CODIGO,
  MAXIMO_DONANTE,
  MAXIMO_INSUMO,
  MAXIMO_OBSERVACIONES,
} from './esquemaLote.ts'
import { useRegistrarLote } from './useRegistrarLote.ts'

const OPCIONES_CATEGORIA = [
  { valor: '', etiqueta: 'Elija una categoría' },
  ...CATEGORIAS_DE_INSUMO.map((categoria) => ({ valor: categoria, etiqueta: categoria })),
]

const OPCIONES_UNIDAD: readonly { valor: UnidadDeMedida; etiqueta: string; nombre: string }[] = [
  { valor: 'KG', etiqueta: 'kg', nombre: 'Kilogramos' },
  { valor: 'G', etiqueta: 'g', nombre: 'Gramos' },
  { valor: 'L', etiqueta: 'L', nombre: 'Litros' },
  { valor: 'ML', etiqueta: 'mL', nombre: 'Mililitros' },
  { valor: 'UNIDAD', etiqueta: 'Unidad', nombre: 'Unidades' },
]

interface FormularioRegistrarLoteProps {
  readonly alTerminar: () => void
}

export function FormularioRegistrarLote({ alTerminar }: FormularioRegistrarLoteProps) {
  const { formulario, hoy, enviar, enviando, error } = useRegistrarLote(alTerminar)
  const { register, watch, formState } = formulario
  const { errors } = formState

  return (
    <form noValidate onSubmit={(evento) => void enviar(evento)} className="flex flex-col gap-4">
      <CampoTexto
        etiqueta="Insumo"
        placeholder="Ej.: Arroz Diana"
        autoComplete="off"
        maxLength={MAXIMO_INSUMO}
        error={errors.insumo?.message}
        {...register('insumo')}
      />
      <CampoSeleccion
        etiqueta="Categoría"
        opciones={OPCIONES_CATEGORIA}
        error={errors.categoria?.message}
        {...register('categoria')}
      />
      <CampoTexto
        etiqueta="Cantidad"
        placeholder="Ej.: 12,5"
        inputMode="decimal"
        autoComplete="off"
        className="font-mono"
        error={errors.cantidad?.message}
        {...register('cantidad')}
      />
      <SelectorOpciones
        etiqueta="Unidad"
        opciones={OPCIONES_UNIDAD}
        envolver
        {...register('unidad')}
      />
      <div className="grid gap-4 md:grid-cols-2">
        <CampoTexto
          etiqueta="Fecha de recepción"
          type="date"
          max={hoy}
          error={errors.fechaRecepcion?.message}
          {...register('fechaRecepcion')}
        />
        <CampoTexto
          etiqueta="Fecha de vencimiento"
          type="date"
          error={errors.fechaVencimiento?.message}
          {...register('fechaVencimiento')}
        />
      </div>
      <CampoTexto
        etiqueta="Código del lote"
        nota="Opcional"
        ayuda="Si lo deja vacío, se genera uno."
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        maxLength={MAXIMO_CODIGO}
        className="font-mono"
        error={errors.codigo?.message}
        {...register('codigo')}
      />
      <CampoTexto
        etiqueta="Donante o proveedor"
        nota="Opcional"
        placeholder="Ej.: Tienda del barrio"
        autoComplete="off"
        maxLength={MAXIMO_DONANTE}
        {...register('donante')}
      />
      <CampoAreaTexto
        etiqueta="Observaciones (opcional)"
        placeholder="Ej.: Bultos sellados, llegaron en buen estado."
        value={watch('observaciones')}
        maxLength={MAXIMO_OBSERVACIONES}
        {...register('observaciones')}
      />
      {error && (
        <Alerta tipo="peligro" titulo="No se registró el lote">
          {mensajeDeError(error)} Lo que escribió sigue aquí.
        </Alerta>
      )}
      <div className="flex flex-col gap-2 md:flex-row-reverse">
        <Boton type="submit" cargando={enviando} className="md:flex-1">
          {!enviando && <PackagePlus aria-hidden="true" className="size-5" />}
          Registrar lote
        </Boton>
        <Boton variante="secundario" onClick={alTerminar}>
          Cancelar
        </Boton>
      </div>
    </form>
  )
}
