import {
  CircleCheck,
  Clock,
  OctagonAlert,
  PackageX,
  TriangleAlert,
  type LucideIcon,
} from 'lucide-react'
import type { Lote } from '@/modules/inventario/domain/Lote.ts'
import {
  diasParaVencer,
  nivelDeVencimiento,
  type NivelDeVencimiento,
} from '@/modules/inventario/domain/vencimiento.ts'

interface IndicadorVencimientoProps {
  readonly lote: Pick<Lote, 'estado' | 'fechaVencimiento'>
  readonly hoy: string
}

interface Apariencia {
  readonly Icono: LucideIcon
  readonly clases: string
}

const APARIENCIA: Record<NivelDeVencimiento | 'sin-existencias', Apariencia> = {
  vencido: { Icono: OctagonAlert, clases: 'bg-danger-soft text-danger' },
  critico: { Icono: TriangleAlert, clases: 'bg-danger-soft text-danger' },
  proximo: { Icono: Clock, clases: 'bg-warning-soft text-warning' },
  seguro: { Icono: CircleCheck, clases: 'bg-success-soft text-success' },
  'sin-existencias': { Icono: PackageX, clases: 'bg-surface-subtle text-ink-secondary' },
}

function textoDeVencimiento(dias: number): string {
  if (dias < -1) return `Venció hace ${-dias} días`
  if (dias === -1) return 'Venció ayer'
  if (dias === 0) return 'Vence hoy'
  if (dias === 1) return 'Vence mañana'
  return `Vence en ${dias} días`
}

export function IndicadorVencimiento({ lote, hoy }: IndicadorVencimientoProps) {
  const sinExistencias = lote.estado === 'AGOTADO' || lote.estado === 'DESCARTADO'
  const nivel = sinExistencias ? 'sin-existencias' : nivelDeVencimiento(lote.fechaVencimiento, hoy)
  const { Icono, clases } = APARIENCIA[nivel]
  const texto = sinExistencias
    ? lote.estado === 'AGOTADO'
      ? 'Agotado'
      : 'Descartado'
    : textoDeVencimiento(diasParaVencer(lote.fechaVencimiento, hoy))

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-label font-medium ${clases}`}
    >
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {texto}
    </span>
  )
}
