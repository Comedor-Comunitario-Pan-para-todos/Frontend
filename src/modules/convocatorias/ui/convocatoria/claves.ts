/** Todo lo de convocatorias cuelga de aquí: al cambiar algo se vuelve a pedir completo. */
export const CLAVE_CONVOCATORIAS = ['convocatorias'] as const

/**
 * Los cupos cambian mientras otros confirman (HU-14): se piden cada 15 segundos y siempre que se
 * vuelve a la aplicación.
 */
export const ACTUALIZACION_DE_CUPOS = {
  refetchInterval: 15_000,
  staleTime: 0,
} as const
