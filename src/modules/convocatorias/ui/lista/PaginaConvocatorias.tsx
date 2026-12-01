import { CalendarDays, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { ConvocatoriasNoDisponibles } from '../convocatoria/ConvocatoriasNoDisponibles.tsx'
import { EncabezadoConvocatorias } from '../convocatoria/EncabezadoConvocatorias.tsx'
import { EsperaDeConvocatorias } from '../convocatoria/EsperaDeConvocatorias.tsx'
import { ListaPorDia } from '../convocatoria/ListaPorDia.tsx'
import { TarjetaConvocatoria } from './TarjetaConvocatoria.tsx'
import { useConvocatorias } from './useConvocatorias.ts'

function ListaDeConvocatorias() {
  const consulta = useConvocatorias()
  const { data: convocatorias, isPending, isFetching } = consulta

  if (isPending) return <EsperaDeConvocatorias aviso="Cargando las convocatorias…" />
  if (!convocatorias) {
    return (
      <ConvocatoriasNoDisponibles
        titulo="No se pudieron cargar las convocatorias"
        reintentando={isFetching}
        alReintentar={() => void consulta.refetch()}
      />
    )
  }
  if (convocatorias.length === 0) {
    return (
      <AvisoCentrado icono={CalendarDays} tono="primario" titulo="Todavía no hay convocatorias">
        Publique la primera para que los voluntarios puedan confirmar su turno.
      </AvisoCentrado>
    )
  }
  return (
    <ListaPorDia convocatorias={convocatorias}>
      {(convocatoria) => <TarjetaConvocatoria convocatoria={convocatoria} />}
    </ListaPorDia>
  )
}

/** Los turnos que publicó la Coordinadora, con sus cupos al momento (RF-13, HU-14). */
export function PaginaConvocatorias() {
  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-6">
      <EncabezadoConvocatorias
        titulo="Convocatorias"
        descripcion="Publique los turnos que necesita y vea quién confirmó."
      />
      <Link
        to="/convocatorias/nueva"
        className="inline-flex min-h-cta items-center justify-center gap-2 rounded-md bg-primary px-6 py-2 text-body-lg font-semibold text-on-primary shadow-primary transition duration-150 ease-press hover:bg-primary-hover active:translate-y-px active:scale-99 active:bg-primary-active md:self-start"
      >
        <Plus aria-hidden="true" className="size-5" />
        Publicar convocatoria
      </Link>
      <ListaDeConvocatorias />
    </div>
  )
}
