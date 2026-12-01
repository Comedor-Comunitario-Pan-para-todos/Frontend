interface EncabezadoConvocatoriasProps {
  readonly titulo: string
  readonly descripcion: string
}

export function EncabezadoConvocatorias({ titulo, descripcion }: EncabezadoConvocatoriasProps) {
  return (
    <header className="flex flex-col gap-1">
      <h1 className="text-heading font-semibold text-ink">{titulo}</h1>
      <p className="text-body text-ink-secondary">{descripcion}</p>
    </header>
  )
}
