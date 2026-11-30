import type { PlazosRetencion } from '@/modules/retencion/domain/PlazosRetencion.ts'
import {
  DATOS_BASICOS,
  DATOS_SENSIBLES,
  textoDePlazo,
} from '@/modules/retencion/ui/retencion/textos.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'

interface ConfirmarPlazosDialogProps {
  /** Los plazos que se van a guardar. Con `null` la hoja está cerrada. */
  readonly nuevos: PlazosRetencion | null
  readonly vigentes: PlazosRetencion | null
  alConfirmar(): void
  alCancelar(): void
}

interface ComparacionProps {
  readonly titulo: string
  readonly antes: number | null
  readonly ahora: number
}

function Comparacion({ titulo, antes, ahora }: ComparacionProps) {
  const cambia = antes !== null && antes !== ahora

  return (
    <div className="flex flex-col py-3">
      <dt className="text-body font-semibold text-ink">{titulo}</dt>
      <dd className="flex flex-wrap items-baseline gap-x-2">
        {cambia && (
          <>
            <span className="font-mono text-label text-ink-secondary">
              <span className="sr-only">Antes: </span>
              {textoDePlazo(antes)}
            </span>
            <span aria-hidden="true" className="text-ink-muted">
              →
            </span>
          </>
        )}
        <span className="font-mono text-body font-medium text-ink">
          {cambia && <span className="sr-only">Ahora: </span>}
          {textoDePlazo(ahora)}
        </span>
        {antes === ahora && <span className="text-label text-ink-muted">Sin cambios</span>}
      </dd>
    </div>
  )
}

export function ConfirmarPlazosDialog({
  nuevos,
  vigentes,
  alConfirmar,
  alCancelar,
}: ConfirmarPlazosDialogProps) {
  return (
    <HojaInferior
      abierta={nuevos !== null}
      titulo={vigentes ? 'Confirmar cambio' : 'Confirmar plazos'}
      alCerrar={alCancelar}
    >
      {nuevos && (
        <dl className="divide-y divide-hairline rounded-md border border-hairline bg-surface-subtle px-4">
          <Comparacion
            titulo={DATOS_BASICOS.titulo}
            antes={vigentes?.diasBasicos ?? null}
            ahora={nuevos.diasBasicos}
          />
          <Comparacion
            titulo={DATOS_SENSIBLES.titulo}
            antes={vigentes?.diasSensibles ?? null}
            ahora={nuevos.diasSensibles}
          />
        </dl>
      )}
      <Alerta tipo="privacidad">
        Este cambio no borra datos en este momento. El sistema revisará a diario qué datos cumplen
        el plazo. Queda registrado con su nombre, la fecha y los valores.
      </Alerta>
      <div className="flex flex-col gap-3 md:flex-row-reverse">
        <Boton onClick={alConfirmar} className="md:flex-1">
          Guardar plazos
        </Boton>
        <Boton variante="secundario" onClick={alCancelar} className="md:flex-1">
          Cancelar
        </Boton>
      </div>
    </HojaInferior>
  )
}
