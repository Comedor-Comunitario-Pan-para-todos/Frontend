import type { DetalleDeConvocatoria } from '@/modules/convocatorias/application/consultarDetalle.ts'
import type { Disponibilidad } from '@/modules/convocatorias/domain/Disponibilidad.ts'
import { admitePuestos, puestoDe } from '@/modules/convocatorias/domain/puestosDelTurno.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { EncabezadoConvocatorias } from '../convocatoria/EncabezadoConvocatorias.tsx'
import { InsigniaDeCupos } from '../convocatoria/InsigniaDeCupos.tsx'
import { NOMBRE_DE_FRANJA, textoDeFecha, textoDeHorario } from '../convocatoria/textos.ts'
import { AsignarPuestoDialog } from '../puestos/AsignarPuestoDialog.tsx'
import { AvisoDePuestos } from '../puestos/AvisoDePuestos.tsx'
import { useAsignarPuesto } from '../puestos/useAsignarPuesto.ts'
import { usePuestosDelTurno } from '../puestos/usePuestosDelTurno.ts'
import type { PuestoDeLaFila } from './FilaRespuesta.tsx'
import { ListaDeRespuestas } from './ListaDeRespuestas.tsx'

export function ContenidoDelDetalle({ detalle }: { readonly detalle: DetalleDeConvocatoria }) {
  const { convocatoria, confirmadas, canceladas } = detalle
  const puestos = usePuestosDelTurno(convocatoria.id)
  const asignacion = useAsignarPuesto()
  const asignaciones = puestos.data
  const seAsigna = admitePuestos(convocatoria, fechaDeHoy())

  function puestoDeLaFila(respuesta: Disponibilidad): PuestoDeLaFila {
    const puesto = puestoDe(respuesta, asignaciones ?? [])
    const alAsignar =
      seAsigna && puesto === null ? () => asignacion.abrir({ respuesta, convocatoria }) : undefined
    return { puesto, alAsignar }
  }

  return (
    <>
      <EncabezadoConvocatorias
        titulo={NOMBRE_DE_FRANJA[convocatoria.franja]}
        descripcion={`${textoDeFecha(convocatoria.fecha)} · ${textoDeHorario(convocatoria)}`}
      />
      <div className="flex flex-col gap-1 rounded-lg border border-hairline bg-surface p-4 shadow-card">
        <p className="text-label text-ink-secondary">Cupos confirmados</p>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="flex items-baseline gap-2 font-mono">
            <span className="text-display font-bold text-ink">{convocatoria.cuposConfirmados}</span>
            <span className="text-body text-ink-muted">de {convocatoria.cupos}</span>
          </p>
          <InsigniaDeCupos convocatoria={convocatoria} />
        </div>
      </div>
      <AvisoDePuestos
        confirmadas={confirmadas}
        asignaciones={asignaciones}
        noCargaron={puestos.isError && !asignaciones}
        reintentando={puestos.isFetching}
        yaTenia={asignacion.yaTenia}
        admitePuestos={seAsigna}
        alReintentar={() => void puestos.refetch()}
      />
      <ListaDeRespuestas
        titulo="Confirmaron"
        respuestas={confirmadas}
        puestoDe={asignaciones ? puestoDeLaFila : undefined}
      />
      {canceladas.length > 0 && <ListaDeRespuestas titulo="Cancelaron" respuestas={canceladas} />}
      <AsignarPuestoDialog asignacion={asignacion} />
    </>
  )
}
