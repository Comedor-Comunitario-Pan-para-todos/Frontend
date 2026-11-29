import { ArrowLeft, CalendarClock, RotateCw, WifiOff } from 'lucide-react'
import { Link } from 'react-router'
import { ultimaRevision } from '@/modules/retencion/domain/historial.ts'
import type { Retencion } from '@/modules/retencion/domain/Retencion.ts'
import { useRetencion } from '@/modules/retencion/ui/retencion/useRetencion.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { EsperaDeLaRetencion } from './EsperaDeLaRetencion.tsx'
import { HistorialRetencion } from './HistorialRetencion.tsx'
import { PlazosVigentes } from './PlazosVigentes.tsx'
import { UltimaRevision } from './UltimaRevision.tsx'

function SinPlazos() {
  return (
    <>
      <AvisoCentrado icono={CalendarClock} tono="primario" titulo="Todavía no hay plazos definidos">
        Mientras no los defina, el sistema no puede revisar qué datos se han guardado más tiempo del
        necesario.
      </AvisoCentrado>
      <Alerta tipo="privacidad" titulo="Por qué definirlos">
        La Ley 1581 pide no guardar datos personales más tiempo del necesario.
      </Alerta>
    </>
  )
}

function ContenidoRetencion({ retencion }: { readonly retencion: Retencion }) {
  if (retencion.politica === null) return <SinPlazos />

  return (
    <>
      <PlazosVigentes politica={retencion.politica} />
      <UltimaRevision politica={retencion.politica} revision={ultimaRevision(retencion)} />
      <HistorialRetencion historial={retencion.historial} />
    </>
  )
}

/** Cuánto tiempo se guardan los datos de las personas (RF-22, HU-23). */
export function PaginaRetencion() {
  const retencion = useRetencion()

  return (
    <div className="mx-auto flex w-full max-w-content flex-col gap-4">
      <Link
        to="/reportes"
        className="-ml-2 inline-flex min-h-touch items-center gap-2 self-start rounded-md px-2 text-body font-medium text-ink transition duration-150 ease-press hover:bg-surface-hover"
      >
        <ArrowLeft aria-hidden="true" className="size-5 text-primary" />
        Volver a Reportes
      </Link>

      <header className="flex flex-col gap-1">
        <h1 className="text-heading font-semibold text-ink">Retención de datos</h1>
        <p className="text-body text-ink-secondary">
          Cuánto tiempo se guardan los datos de quienes dejan de venir al comedor.
        </p>
      </header>

      {retencion.isPending && (
        <>
          <p role="status" className="sr-only">
            Cargando la retención de datos…
          </p>
          <EsperaDeLaRetencion />
        </>
      )}

      {retencion.isError && !retencion.data && (
        <AvisoCentrado
          icono={WifiOff}
          tono="peligro"
          titulo="No se pudo cargar la retención de datos"
          accion={
            <Boton
              variante="secundario"
              cargando={retencion.isFetching}
              onClick={() => void retencion.refetch()}
              className="w-full"
            >
              {!retencion.isFetching && <RotateCw aria-hidden="true" className="size-5" />}
              Reintentar
            </Boton>
          }
        >
          Revise la conexión y vuelva a intentarlo.
        </AvisoCentrado>
      )}

      {retencion.data && <ContenidoRetencion retencion={retencion.data} />}
    </div>
  )
}
