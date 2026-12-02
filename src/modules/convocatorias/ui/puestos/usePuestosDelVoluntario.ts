import { useQuery } from '@tanstack/react-query'
import { useDependencias } from '@/app/contextoDependencias.ts'
import { ACTUALIZACION_DE_CUPOS, CLAVE_CONVOCATORIAS } from '../convocatoria/claves.ts'

/** Los puestos del voluntario en todos sus turnos, para «Mis turnos». */
export function useMisPuestos() {
  const { consultarMisPuestos } = useDependencias()

  return useQuery({
    ...ACTUALIZACION_DE_CUPOS,
    queryKey: [...CLAVE_CONVOCATORIAS, 'voluntario', 'puestos'],
    queryFn: () => consultarMisPuestos(),
  })
}

/** Los turnos que el voluntario tiene hoy, con su puesto, para el Inicio. */
export function useMisTurnosDeHoy() {
  const { consultarMisTurnosDeHoy } = useDependencias()

  return useQuery({
    ...ACTUALIZACION_DE_CUPOS,
    queryKey: [...CLAVE_CONVOCATORIAS, 'voluntario', 'hoy'],
    queryFn: () => consultarMisTurnosDeHoy(),
  })
}
