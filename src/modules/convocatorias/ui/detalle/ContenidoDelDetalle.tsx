import type { DetalleDeConvocatoria } from '@/modules/convocatorias/application/consultarDetalle.ts'
import { EncabezadoConvocatorias } from '../convocatoria/EncabezadoConvocatorias.tsx'
import { InsigniaDeCupos } from '../convocatoria/InsigniaDeCupos.tsx'
import { NOMBRE_DE_FRANJA, textoDeFecha, textoDeHorario } from '../convocatoria/textos.ts'
import { ListaDeRespuestas } from './ListaDeRespuestas.tsx'

export function ContenidoDelDetalle({ detalle }: { readonly detalle: DetalleDeConvocatoria }) {
  const { convocatoria, confirmadas, canceladas } = detalle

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
      <ListaDeRespuestas titulo="Confirmaron" respuestas={confirmadas} />
      {canceladas.length > 0 && <ListaDeRespuestas titulo="Cancelaron" respuestas={canceladas} />}
    </>
  )
}
