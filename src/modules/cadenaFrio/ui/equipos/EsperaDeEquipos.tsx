const TARJETAS_DE_ESPERA = [1, 2, 3]

export function EsperaDeEquipos() {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-3 md:grid md:grid-cols-2 xl:grid-cols-3">
      {TARJETAS_DE_ESPERA.map((tarjeta) => (
        <li
          key={tarjeta}
          className="flex animate-pulse items-center gap-3 rounded-lg border border-hairline bg-surface p-4"
        >
          <span className="size-10 shrink-0 rounded-md bg-surface-subtle" />
          <span className="flex flex-1 flex-col gap-2">
            <span className="h-5 w-2/3 rounded-sm bg-surface-subtle" />
            <span className="h-4 w-1/3 rounded-sm bg-surface-subtle" />
          </span>
        </li>
      ))}
    </ul>
  )
}
