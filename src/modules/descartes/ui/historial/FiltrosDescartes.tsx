import {
  esMotivoDeDescarte,
  MOTIVOS_DE_DESCARTE,
} from '@/modules/descartes/domain/motivoDeDescarte.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { CampoSeleccion } from '@/shared/ui/CampoSeleccion.tsx'
import { CampoTexto } from '@/shared/ui/CampoTexto.tsx'
import { NOMBRE_DE_MOTIVO } from '../descarte/textosDeDescarte.ts'
import type { HistorialDescartes } from './useHistorialDescartes.ts'

const TODOS_LOS_MOTIVOS = ''

const OPCIONES_DE_MOTIVO = [
  { valor: TODOS_LOS_MOTIVOS, etiqueta: 'Todos' },
  ...MOTIVOS_DE_DESCARTE.map((motivo) => ({ valor: motivo, etiqueta: NOMBRE_DE_MOTIVO[motivo] })),
]

export function FiltrosDescartes({ historial }: { readonly historial: HistorialDescartes }) {
  const hoy = fechaDeHoy()

  return (
    <div className="grid gap-3 md:grid-cols-3">
      <CampoSeleccion
        etiqueta="Motivo"
        opciones={OPCIONES_DE_MOTIVO}
        value={historial.motivo ?? TODOS_LOS_MOTIVOS}
        onChange={(evento) => {
          const valor = evento.target.value
          historial.cambiarMotivo(esMotivoDeDescarte(valor) ? valor : null)
        }}
      />
      <CampoTexto
        etiqueta="Desde"
        type="date"
        max={hoy}
        value={historial.desde}
        onChange={(evento) => historial.cambiarDesde(evento.target.value)}
      />
      <CampoTexto
        etiqueta="Hasta"
        type="date"
        max={hoy}
        value={historial.hasta}
        onChange={(evento) => historial.cambiarHasta(evento.target.value)}
      />
    </div>
  )
}
