import { Pencil, RefreshCw } from 'lucide-react'
import type {
  CambioDePlazos,
  EventoRetencion,
  RevisionDiaria,
} from '@/modules/retencion/domain/Retencion.ts'
import { nombreDeOperador, textoDePlazo } from '@/modules/retencion/ui/retencion/textos.ts'
import { formatearFechaYHora } from '@/shared/ui/formatearFechaYHora.ts'

interface CambioDeUnPlazoProps {
  readonly datos: string
  readonly antes: number | null
  readonly ahora: number
}

function CambioDeUnPlazo({ datos, antes, ahora }: CambioDeUnPlazoProps) {
  const igual = antes === ahora

  return (
    <span>
      {datos}:{' '}
      {antes !== null && !igual && (
        <>
          <span className="sr-only">de </span>
          {textoDePlazo(antes)}
          <span aria-hidden="true"> → </span>
          <span className="sr-only"> a </span>
        </>
      )}
      {textoDePlazo(ahora)}
      {igual && ' (sin cambios)'}
    </span>
  )
}

function Cambio({ cambio }: { readonly cambio: CambioDePlazos }) {
  const { anterior, vigente } = cambio

  return (
    <>
      <span className="text-body font-semibold text-ink">
        {anterior ? 'Cambio de plazos' : 'Se definieron los plazos'}
      </span>
      <span className="text-label text-ink-muted">
        {formatearFechaYHora(cambio.registradoEn)} · {nombreDeOperador(cambio.operador)}
      </span>
      <span className="flex flex-col text-label text-ink-secondary">
        <CambioDeUnPlazo
          datos="Básicos"
          antes={anterior?.diasBasicos ?? null}
          ahora={vigente.diasBasicos}
        />
        <CambioDeUnPlazo
          datos="Sensibles"
          antes={anterior?.diasSensibles ?? null}
          ahora={vigente.diasSensibles}
        />
      </span>
    </>
  )
}

function textoDeConteo(cantidad: number): string {
  return `${cantidad} ${cantidad === 1 ? 'persona' : 'personas'} en verificación`
}

function Revision({ revision }: { readonly revision: RevisionDiaria }) {
  return (
    <>
      <span className="text-body font-semibold text-ink">Revisión diaria</span>
      <span className="text-label text-ink-muted">
        {formatearFechaYHora(revision.registradoEn)} · Automática
      </span>
      <span className="flex flex-col text-label text-ink-secondary">
        <span>Básicos: {textoDeConteo(revision.basicosEnVerificacion)}</span>
        <span>Sensibles: {textoDeConteo(revision.sensiblesEnVerificacion)}</span>
      </span>
    </>
  )
}

export function FilaHistorial({ evento }: { readonly evento: EventoRetencion }) {
  const esCambio = evento.tipo === 'CAMBIO'
  const Icono = esCambio ? Pencil : RefreshCw

  return (
    <li className="flex items-start gap-3 py-3">
      <span
        className={`flex size-10 shrink-0 rounded-md ${esCambio ? 'bg-primary-soft text-primary' : 'bg-surface-subtle text-ink-secondary'}`}
      >
        <Icono aria-hidden="true" className="m-auto size-5" />
      </span>
      <div className="flex min-w-0 flex-col">
        {esCambio ? <Cambio cambio={evento} /> : <Revision revision={evento} />}
      </div>
    </li>
  )
}
