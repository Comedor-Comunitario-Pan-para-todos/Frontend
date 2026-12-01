const TARJETAS_DE_ESPERA = [1, 2, 3]

export function EsperaDeConvocatorias({ aviso }: { readonly aviso: string }) {
  return (
    <>
      <p role="status" className="sr-only">
        {aviso}
      </p>
      <div aria-hidden="true" className="flex animate-pulse flex-col gap-3">
        <span className="h-6 w-1/2 rounded-sm bg-surface-hover" />
        {TARJETAS_DE_ESPERA.map((tarjeta) => (
          <span key={tarjeta} className="h-28 rounded-lg bg-surface-hover" />
        ))}
      </div>
    </>
  )
}
