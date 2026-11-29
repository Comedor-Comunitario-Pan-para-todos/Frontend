const CLASES_TARJETA =
  'flex flex-col gap-4 rounded-lg border border-hairline bg-surface p-4 shadow-card'

export function EsperaDeLaRetencion() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-4">
      <div className={CLASES_TARJETA}>
        <span className="h-6 w-2/5 rounded-sm bg-surface-hover" />
        <span className="h-11 w-full rounded-sm bg-surface-hover" />
        <span className="h-11 w-full rounded-sm bg-surface-hover" />
        <span className="h-4 w-2/3 rounded-sm bg-surface-hover" />
      </div>
      <div className={CLASES_TARJETA}>
        <span className="h-6 w-2/5 rounded-sm bg-surface-hover" />
        <span className="h-16 w-full rounded-sm bg-surface-hover" />
        <span className="h-14 w-full rounded-sm bg-surface-hover" />
      </div>
    </div>
  )
}
