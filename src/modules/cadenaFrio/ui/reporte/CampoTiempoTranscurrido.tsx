import { CircleAlert } from 'lucide-react'
import { useId, type ComponentProps } from 'react'

interface CampoTiempoTranscurridoProps {
  readonly horas: ComponentProps<'input'>
  readonly minutos: ComponentProps<'input'>
  readonly error?: string
}

const CLASES_CAMPO =
  'h-touch w-full rounded-md border bg-surface px-4 font-mono text-body text-ink placeholder:text-ink-muted'

export function CampoTiempoTranscurrido({ horas, minutos, error }: CampoTiempoTranscurridoProps) {
  const id = useId()
  const idError = `${id}-error`
  const borde = error ? 'border-danger' : 'border-border-input'
  const comunes = {
    inputMode: 'numeric' as const,
    autoComplete: 'off',
    'aria-invalid': error ? true : undefined,
    'aria-describedby': error ? idError : undefined,
    className: `${CLASES_CAMPO} ${borde}`,
  }

  return (
    <fieldset className="flex min-w-0 flex-col gap-1">
      <legend className="mb-1 text-label font-medium text-ink">¿Hace cuánto está fallando?</legend>
      <div className="grid grid-cols-2 gap-2">
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-horas`} className="text-label text-ink-secondary">
            Horas
          </label>
          <input {...horas} {...comunes} id={`${id}-horas`} placeholder="0" />
        </div>
        <div className="flex flex-col gap-1">
          <label htmlFor={`${id}-minutos`} className="text-label text-ink-secondary">
            Minutos
          </label>
          <input {...minutos} {...comunes} id={`${id}-minutos`} placeholder="0" />
        </div>
      </div>
      {error && (
        <p id={idError} className="flex items-start gap-1 text-label text-danger">
          <CircleAlert aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
          {error}
        </p>
      )}
    </fieldset>
  )
}
