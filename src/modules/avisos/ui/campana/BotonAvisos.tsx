import { Bell } from 'lucide-react'
import { useState } from 'react'
import { totalDeLotesConAviso } from '@/modules/avisos/domain/avisosPendientes.ts'
import { HojaInferior } from '@/shared/ui/HojaInferior.tsx'
import { ContenidoDeAvisos } from '../hoja/ContenidoDeAvisos.tsx'
import { useAvisosPendientes } from '../pendientes/useAvisosPendientes.ts'

const MAXIMO_VISIBLE = 99

function etiquetaDe(total: number | null): string {
  if (total === null || total === 0) return 'Avisos de vencimiento'
  return `Avisos de vencimiento: ${total} ${total === 1 ? 'lote por revisar' : 'lotes por revisar'}`
}

/** Campana de la cabecera con cuántos lotes vencidos o por vencer falta revisar (RF-09). */
export function BotonAvisos() {
  const [abierta, setAbierta] = useState(false)
  const { data } = useAvisosPendientes()
  const total = data ? totalDeLotesConAviso(data) : null
  const hayVencidos = (data?.vencidos.length ?? 0) > 0
  const cerrar = () => setAbierta(false)

  return (
    <>
      <button
        type="button"
        aria-label={etiquetaDe(total)}
        aria-haspopup="dialog"
        aria-expanded={abierta}
        onClick={() => setAbierta(true)}
        className="relative flex size-touch shrink-0 items-center justify-center rounded-md border border-border-input bg-surface text-ink transition duration-150 ease-press hover:bg-surface-hover active:scale-99 lg:w-full lg:justify-start lg:gap-3 lg:px-4"
      >
        <Bell aria-hidden="true" className="size-6 lg:size-5" />
        <span aria-hidden="true" className="hidden text-body-lg font-semibold lg:inline">
          Avisos
        </span>
        {total !== null && total > 0 && (
          <span
            aria-hidden="true"
            className={`absolute -top-2 -right-2 flex h-6 min-w-6 items-center justify-center rounded-pill px-1.5 font-mono text-label font-semibold text-on-primary lg:static lg:ml-auto ${hayVencidos ? 'bg-danger' : 'bg-warning'}`}
          >
            {total > MAXIMO_VISIBLE ? `${MAXIMO_VISIBLE}+` : total}
          </span>
        )}
      </button>

      <HojaInferior abierta={abierta} titulo="Avisos de vencimiento" alCerrar={cerrar}>
        {abierta && <ContenidoDeAvisos alIrAlInventario={cerrar} />}
      </HojaInferior>
    </>
  )
}
