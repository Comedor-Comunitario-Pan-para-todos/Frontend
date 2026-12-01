import { useParams } from 'react-router'
import { ConvocatoriasNoDisponibles } from '../convocatoria/ConvocatoriasNoDisponibles.tsx'
import { EsperaDeConvocatorias } from '../convocatoria/EsperaDeConvocatorias.tsx'
import { VolverAConvocatorias } from '../convocatoria/VolverAConvocatorias.tsx'
import { ContenidoDelDetalle } from './ContenidoDelDetalle.tsx'
import { useDetalleDeConvocatoria } from './useDetalleDeConvocatoria.ts'

/** Quién confirmó y quién canceló un turno publicado (RF-13, HU-14). */
export function PaginaDetalle() {
  const { id = '' } = useParams()
  const consulta = useDetalleDeConvocatoria(id)

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-4">
      <VolverAConvocatorias />
      {consulta.isPending && <EsperaDeConvocatorias aviso="Cargando la convocatoria…" />}
      {consulta.isError && !consulta.data && (
        <ConvocatoriasNoDisponibles
          titulo="No se pudo cargar la convocatoria"
          reintentando={consulta.isFetching}
          alReintentar={() => void consulta.refetch()}
        />
      )}
      {consulta.data && <ContenidoDelDetalle detalle={consulta.data} />}
    </div>
  )
}
