import { periodosRecientes } from '@/modules/reportes/domain/periodoDeGestion.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { CampoSeleccion } from '@/shared/ui/CampoSeleccion.tsx'
import { nombreDelPeriodo } from './nombreDelPeriodo.ts'

const MESES_A_LA_VISTA = 12

interface SelectorPeriodoProps {
  readonly etiqueta?: string
  readonly periodo: string
  readonly alCambiar: (periodo: string) => void
}

export function SelectorPeriodo({
  etiqueta = 'Mes del informe',
  periodo,
  alCambiar,
}: SelectorPeriodoProps) {
  const opciones = periodosRecientes(fechaDeHoy(), MESES_A_LA_VISTA).map((valor) => ({
    valor,
    etiqueta: nombreDelPeriodo(valor),
  }))

  return (
    <CampoSeleccion
      etiqueta={etiqueta}
      opciones={opciones}
      value={periodo}
      onChange={(evento) => alCambiar(evento.target.value)}
    />
  )
}
