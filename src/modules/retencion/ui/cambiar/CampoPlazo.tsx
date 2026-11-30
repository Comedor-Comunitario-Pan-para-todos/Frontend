import { useId } from 'react'
import { useFormContext } from 'react-hook-form'
import type { UnidadDePlazo } from '@/modules/retencion/domain/plazo.ts'
import { textoDePlazo } from '@/modules/retencion/ui/retencion/textos.ts'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'
import { SelectorOpciones, type OpcionSelector } from '@/shared/ui/SelectorOpciones.tsx'
import type { CamposPlazos, NombreDePlazo } from './esquemaPlazos.ts'

interface CampoPlazoProps {
  readonly nombre: NombreDePlazo
  readonly titulo: string
  readonly detalle: string
  /** El plazo que rige hoy, o `null` si todavía no hay. */
  readonly diasVigentes: number | null
}

const UNIDADES: readonly (OpcionSelector & { readonly valor: UnidadDePlazo })[] = [
  { valor: 'DIAS', etiqueta: 'Días' },
  { valor: 'MESES', etiqueta: 'Meses' },
  { valor: 'ANIOS', etiqueta: 'Años' },
]

export function CampoPlazo({ nombre, titulo, detalle, diasVigentes }: CampoPlazoProps) {
  const idTitulo = useId()
  const { register, trigger, getValues, formState } = useFormContext<CamposPlazos>()
  const error = formState.errors[nombre]?.cantidad?.message

  return (
    <section
      aria-labelledby={idTitulo}
      className="flex flex-col gap-4 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <div className="flex flex-col">
        <h2 id={idTitulo} className="text-body font-semibold text-ink">
          {titulo}
        </h2>
        <p className="text-label text-ink-secondary">{detalle}</p>
      </div>
      <CampoTexto
        {...register(`${nombre}.cantidad`)}
        etiqueta="Guardar durante"
        inputMode="numeric"
        autoComplete="off"
        error={error}
        className="font-mono"
      />
      <SelectorOpciones
        {...register(`${nombre}.unidad`, {
          // El máximo depende de la unidad: se vuelve a revisar lo que ya se escribió.
          onChange: () => {
            if (getValues(`${nombre}.cantidad`) !== '') void trigger(`${nombre}.cantidad`)
          },
        })}
        etiqueta="Unidad"
        opciones={UNIDADES}
        ayuda={diasVigentes === null ? undefined : `Vigente: ${textoDePlazo(diasVigentes)}`}
      />
    </section>
  )
}
