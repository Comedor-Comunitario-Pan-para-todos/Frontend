import { CalendarClock } from 'lucide-react'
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
