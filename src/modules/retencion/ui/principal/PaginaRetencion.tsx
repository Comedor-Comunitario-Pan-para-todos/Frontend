import { CalendarClock, Pencil } from 'lucide-react'
import { Link } from 'react-router'
import { ultimaRevision } from '@/modules/retencion/domain/historial.ts'
import type { Retencion } from '@/modules/retencion/domain/Retencion.ts'
import { CargaDeRetencion } from '@/modules/retencion/ui/retencion/CargaDeRetencion.tsx'
import { EncabezadoRetencion } from '@/modules/retencion/ui/retencion/EncabezadoRetencion.tsx'
import { useRetencion } from '@/modules/retencion/ui/retencion/useRetencion.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { HistorialRetencion } from './HistorialRetencion.tsx'
import { PlazosVigentes } from './PlazosVigentes.tsx'
import { UltimaRevision } from './UltimaRevision.tsx'

function EnlaceACambiar({ texto }: { readonly texto: string }) {
  return (
    <Link
      to="/reportes/retencion/cambiar"
      className="inline-flex min-h-cta w-full items-center justify-center gap-2 rounded-md bg-primary px-6 py-2 text-body-lg font-semibold text-on-primary shadow-primary transition duration-150 ease-press hover:bg-primary-hover active:translate-y-px active:scale-99 active:bg-primary-active md:w-auto md:self-end"
    >
      <Pencil aria-hidden="true" className="size-5" />
      {texto}
    </Link>
  )
}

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
      <EnlaceACambiar texto="Definir plazos" />
    </>
  )
}

function ContenidoRetencion({ retencion }: { readonly retencion: Retencion }) {
  if (retencion.politica === null) return <SinPlazos />

  return (
    <>
      <PlazosVigentes politica={retencion.politica} />
      <EnlaceACambiar texto="Cambiar plazos" />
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
      <EncabezadoRetencion
        titulo="Retención de datos"
        descripcion="Cuánto tiempo se guardan los datos de quienes dejan de venir al comedor."
        volver={{ ruta: '/reportes', texto: 'Volver a Reportes' }}
      />
      <CargaDeRetencion consulta={retencion}>
        {(datos) => <ContenidoRetencion retencion={datos} />}
      </CargaDeRetencion>
    </div>
  )
}
