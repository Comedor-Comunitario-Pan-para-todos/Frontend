import { CircleAlert, Plus, X } from 'lucide-react'
import { useId, type KeyboardEvent } from 'react'
import {
  LARGO_MAXIMO_INSUMO,
  limpiarInsumos,
} from '@/modules/cadenaFrio/domain/reglasDeIncidente.ts'
import { Boton } from '@/shared/ui/Boton.tsx'
import { useSugerenciasDeInsumos } from './useSugerenciasDeInsumos.ts'

interface CampoInsumosAfectadosProps {
  readonly insumos: readonly string[]
  alCambiarInsumos(insumos: string[]): void
  readonly escrito: string
  alCambiarEscrito(texto: string): void
  readonly error?: string
}

export function CampoInsumosAfectados({
  insumos,
  alCambiarInsumos,
  escrito,
  alCambiarEscrito,
  error,
}: CampoInsumosAfectadosProps) {
  const idCampo = useId()
  const idAyuda = `${idCampo}-ayuda`
  const sugerencias = useSugerenciasDeInsumos(escrito, insumos)

  function agregar(insumo: string) {
    const nuevos = limpiarInsumos([...insumos, insumo])
    if (nuevos.length > insumos.length) alCambiarInsumos(nuevos)
    alCambiarEscrito('')
  }

  function quitar(insumo: string) {
    alCambiarInsumos(insumos.filter((elegido) => elegido !== insumo))
  }

  function alPresionarTecla(evento: KeyboardEvent<HTMLInputElement>) {
    if (evento.key !== 'Enter') return
    evento.preventDefault()
    agregar(escrito)
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-2">
      <legend className="mb-2 flex w-full items-baseline justify-between gap-3 text-label">
        <span className="font-medium text-ink">Insumos afectados</span>
        <span className="shrink-0 text-ink-muted">Opcional</span>
      </legend>

      {insumos.length > 0 && (
        <ul aria-label="Insumos anotados" className="flex flex-wrap gap-2">
          {insumos.map((insumo) => (
            <li
              key={insumo}
              className="flex min-h-touch items-center gap-1 rounded-md bg-surface-subtle pl-4 text-body text-ink"
            >
              {insumo}
              <button
                type="button"
                aria-label={`Quitar ${insumo}`}
                onClick={() => quitar(insumo)}
                className="flex size-touch shrink-0 cursor-pointer items-center justify-center rounded-md text-ink-secondary transition duration-150 ease-press hover:bg-surface-hover"
              >
                <X aria-hidden="true" className="size-5" />
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="flex gap-2">
        <label htmlFor={idCampo} className="sr-only">
          Insumo afectado
        </label>
        <input
          id={idCampo}
          value={escrito}
          onChange={(evento) => alCambiarEscrito(evento.target.value)}
          onKeyDown={alPresionarTecla}
          maxLength={LARGO_MAXIMO_INSUMO}
          autoComplete="off"
          placeholder="Ej.: Leche entera"
          aria-describedby={idAyuda}
          aria-invalid={error ? true : undefined}
          className={`h-touch min-w-0 flex-1 rounded-md border bg-surface px-4 text-body text-ink placeholder:text-ink-muted ${error ? 'border-danger' : 'border-border-input'}`}
        />
        <Boton
          variante="secundario"
          disabled={escrito.trim() === ''}
          onClick={() => agregar(escrito)}
        >
          Agregar
        </Boton>
      </div>

      {sugerencias.length > 0 && (
        <ul aria-label="Insumos del inventario" className="flex flex-wrap gap-2">
          {sugerencias.map((insumo) => (
            <li key={insumo}>
              <button
                type="button"
                aria-label={`Agregar ${insumo}`}
                onClick={() => agregar(insumo)}
                className="flex min-h-touch cursor-pointer items-center gap-1 rounded-md bg-primary-soft px-4 text-body font-medium text-primary transition duration-150 ease-press hover:text-primary-hover active:translate-y-px active:scale-99"
              >
                <Plus aria-hidden="true" className="size-5" />
                {insumo}
              </button>
            </li>
          ))}
        </ul>
      )}

      {error ? (
        <p id={idAyuda} className="flex items-start gap-1 text-label text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      ) : (
        <p id={idAyuda} className="text-label text-ink-muted">
          Los que estaban dentro del equipo. Escriba y toque «Agregar», o elija uno del inventario.
        </p>
      )}
    </fieldset>
  )
}
