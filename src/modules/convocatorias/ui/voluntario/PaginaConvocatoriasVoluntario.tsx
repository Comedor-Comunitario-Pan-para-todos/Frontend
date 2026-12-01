import { ConvocatoriasNoDisponibles } from '../convocatoria/ConvocatoriasNoDisponibles.tsx'
import { EncabezadoConvocatorias } from '../convocatoria/EncabezadoConvocatorias.tsx'
import { EsperaDeConvocatorias } from '../convocatoria/EsperaDeConvocatorias.tsx'
import { TurnosDelVoluntario } from './TurnosDelVoluntario.tsx'
import { useConvocatoriasDelVoluntario } from './useConvocatoriasDelVoluntario.ts'

/** El voluntario ve los turnos publicados, confirma y cancela los suyos (RF-13, HU-15). */
export function PaginaConvocatoriasVoluntario() {
  const consulta = useConvocatoriasDelVoluntario()

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <EncabezadoConvocatorias
        titulo="Convocatorias"
        descripcion="Confirme los turnos en los que puede ayudar."
      />
      {consulta.isPending && <EsperaDeConvocatorias aviso="Cargando las convocatorias…" />}
      {consulta.isError && !consulta.data && (
        <ConvocatoriasNoDisponibles
          titulo="No se pudieron cargar las convocatorias"
          reintentando={consulta.isFetching}
          alReintentar={() => void consulta.refetch()}
        />
      )}
      {consulta.data && <TurnosDelVoluntario datos={consulta.data} />}
    </div>
  )
}
