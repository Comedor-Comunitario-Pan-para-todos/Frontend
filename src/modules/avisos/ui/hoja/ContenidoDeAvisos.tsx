import { BellOff, Clock, OctagonAlert } from 'lucide-react'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { mensajeDeError } from '@/shared/ui/mensajeDeError.ts'
import { useRecuperarFoco } from '@/shared/ui/useRecuperarFoco.ts'
import { useAvisosPendientes } from '../pendientes/useAvisosPendientes.ts'
import { useMarcarLeido } from '../pendientes/useMarcarLeido.ts'
import { GrupoDeAvisos } from './GrupoDeAvisos.tsx'

const FILAS_DE_ESPERA = [1, 2]

function EsperaDeAvisos() {
  return (
    <ul aria-hidden="true" className="flex flex-col gap-3">
      {FILAS_DE_ESPERA.map((fila) => (
        <li
          key={fila}
          className="flex animate-pulse flex-col gap-3 rounded-lg border border-hairline bg-surface p-4"
        >
          <span className="h-5 w-2/3 rounded-sm bg-surface-subtle" />
          <span className="h-7 w-32 rounded-pill bg-surface-subtle" />
          <span className="h-touch rounded-md bg-surface-subtle" />
        </li>
      ))}
    </ul>
  )
}

interface ContenidoDeAvisosProps {
  alIrAlInventario(): void
}

/** Lo que se ve dentro de la hoja de avisos: los lotes vencidos, los que vencen pronto o nada. */
export function ContenidoDeAvisos({ alIrAlInventario }: ContenidoDeAvisosProps) {
  const consulta = useAvisosPendientes()
  const { marcar, marcando, marcadoHace, fallo } = useMarcarLeido()
  // Al quitar la fila, el botón que tenía el foco desaparece: el foco pasa al mensaje.
  const mensajes = useRecuperarFoco<HTMLDivElement>(marcadoHace?.idLote ?? '')
  const hoy = fechaDeHoy()

  if (consulta.data === undefined) {
    if (!consulta.isError) {
      return (
        <>
          <p role="status" className="sr-only">
            Cargando avisos…
          </p>
          <EsperaDeAvisos />
        </>
      )
    }
    return (
      <AvisoCentrado
        icono={OctagonAlert}
        tono="peligro"
        titulo="No se pudieron cargar los avisos"
        accion={
          <Boton onClick={() => void consulta.refetch()} cargando={consulta.isFetching}>
            Reintentar
          </Boton>
        }
      >
        {mensajeDeError(consulta.error)}
      </AvisoCentrado>
    )
  }

  const { vencidos, porVencer } = consulta.data
  const sinAvisos = vencidos.length === 0 && porVencer.length === 0

  return (
    <div className="flex flex-col gap-6">
      <div ref={mensajes} tabIndex={-1} className="outline-none empty:hidden">
        {marcadoHace && (
          <Alerta tipo="exito">{marcadoHace.insumo} quedó marcado como leído.</Alerta>
        )}
      </div>

      {sinAvisos ? (
        <AvisoCentrado icono={BellOff} tono="neutro" titulo="No hay avisos pendientes">
          Cuando un lote esté por vencer o venza, aparecerá aquí.
        </AvisoCentrado>
      ) : (
        <>
          <p className="text-body text-ink-secondary">
            Son una ayuda: usted revisa cada alimento y decide si se usa o se descarta.
          </p>
          <GrupoDeAvisos
            titulo="Vencidos y bloqueados"
            descripcion="No los use sin revisarlos. Si no sirven, regístrelos como descarte."
            Icono={OctagonAlert}
            tono="peligro"
            lotes={vencidos}
            hoy={hoy}
            marcando={marcando}
            fallo={fallo}
            alMarcar={marcar}
            alVerEnInventario={alIrAlInventario}
          />
          <GrupoDeAvisos
            titulo="Por vencer"
            descripcion="Úselos primero: el que vence antes, sale antes."
            Icono={Clock}
            tono="aviso"
            lotes={porVencer}
            hoy={hoy}
            marcando={marcando}
            fallo={fallo}
            alMarcar={marcar}
            alVerEnInventario={alIrAlInventario}
          />
        </>
      )}
    </div>
  )
}
