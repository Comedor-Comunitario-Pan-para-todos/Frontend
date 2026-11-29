import type { ReactNode } from 'react'
import type { Retencion } from '@/modules/retencion/domain/Retencion.ts'
import { EsperaDeLaRetencion } from './EsperaDeLaRetencion.tsx'
import { RetencionNoDisponible } from './RetencionNoDisponible.tsx'
import type { useRetencion } from './useRetencion.ts'

interface CargaDeRetencionProps {
  readonly consulta: ReturnType<typeof useRetencion>
  readonly children: (retencion: Retencion) => ReactNode
}

/** Espera, fallo o contenido. Si una recarga falla, se conserva lo que ya se había cargado. */
export function CargaDeRetencion({ consulta, children }: CargaDeRetencionProps) {
  if (consulta.data) return children(consulta.data)
  if (consulta.isError) {
    return (
      <RetencionNoDisponible
        reintentando={consulta.isFetching}
        alReintentar={() => void consulta.refetch()}
      />
    )
  }
  return (
    <>
      <p role="status" className="sr-only">
        Cargando la retención de datos…
      </p>
      <EsperaDeLaRetencion />
    </>
  )
}
