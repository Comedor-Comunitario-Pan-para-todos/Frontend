import { useId } from 'react'
import { esAnteriorAlCambio } from '@/modules/retencion/domain/historial.ts'
import type { PoliticaRetencion, RevisionDiaria } from '@/modules/retencion/domain/Retencion.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { formatearFechaYHora } from '@/shared/ui/formatearFechaYHora.ts'

interface UltimaRevisionProps {
  readonly politica: PoliticaRetencion
  readonly revision: RevisionDiaria | null
}

interface ConteoProps {
  readonly cantidad: number
  readonly datos: string
}

function Conteo({ cantidad, datos }: ConteoProps) {
  return (
    <p className="flex flex-col">
      <span className="font-mono text-display font-bold text-ink">{cantidad}</span>
      <span className="text-label text-ink-secondary">
        {cantidad === 1 ? 'persona' : 'personas'} con {datos} en verificación
      </span>
    </p>
  )
}

/** Qué encontró la revisión automática de cada día. La revisión no borra nada. */
export function UltimaRevision({ politica, revision }: UltimaRevisionProps) {
  const idTitulo = useId()

  return (
    <section
      aria-labelledby={idTitulo}
      className="flex flex-col gap-4 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <div className="flex flex-col">
        <h2 id={idTitulo} className="text-title font-semibold text-ink">
          Última revisión
        </h2>
        <p className="text-label text-ink-muted">
          {revision
            ? `${formatearFechaYHora(revision.registradoEn)} · Automática, cada día`
            : 'Todavía no se ha hecho ninguna'}
        </p>
      </div>

      {revision === null ? (
        <Alerta tipo="privacidad">
          El sistema revisa los datos una vez al día. La primera revisión aparecerá aquí.
        </Alerta>
      ) : esAnteriorAlCambio(revision, politica) ? (
        <Alerta tipo="privacidad">
          Los plazos cambiaron después de esta revisión. Los conteos se actualizan en la próxima
          revisión diaria.
        </Alerta>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-4">
            <Conteo cantidad={revision.basicosEnVerificacion} datos="datos básicos" />
            <Conteo cantidad={revision.sensiblesEnVerificacion} datos="datos sensibles" />
          </div>
          <Alerta tipo="privacidad">
            «En verificación» quiere decir que los datos cumplieron el plazo desde la última
            actividad de la persona. Esta revisión no los borra.
          </Alerta>
        </>
      )}
    </section>
  )
}
