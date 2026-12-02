import { ChevronRight, CircleCheckBig, GraduationCap } from 'lucide-react'
import { useId } from 'react'
import { Link } from 'react-router'
import { calcularAvance, type AvanceInduccion } from '@/modules/induccion/domain/avanceInduccion.ts'
import { BarraAvance } from '@/modules/induccion/ui/avance/BarraAvance.tsx'
import { textoDeMinutos, textoDeTemas } from '@/modules/induccion/ui/avance/textos.ts'
import { useGuiaInduccion } from '@/modules/induccion/ui/avance/useGuiaInduccion.ts'

function EstadoGuia({ avance }: { readonly avance: AvanceInduccion }) {
  const { leidos, total, completa, minutosRestantes } = avance

  if (completa) {
    return (
      <p className="flex items-center gap-1.5 text-label font-medium text-success">
        <CircleCheckBig aria-hidden="true" className="size-4 shrink-0" />
        Completada · {total === 1 ? 'leyó el tema' : `leyó los ${total} temas`}
      </p>
    )
  }

  const faltan =
    leidos > 0
      ? `Le faltan ${total - leidos} de ${textoDeTemas(total)}`
      : `${textoDeTemas(total)} cortos`
  return (
    <p className="text-label text-ink-secondary">
      {faltan} · unos {textoDeMinutos(minutosRestantes)}
    </p>
  )
}

function textoDelEnlace({ leidos, completa }: AvanceInduccion): string {
  if (completa) return 'Volver a leer la guía'
  return leidos > 0 ? 'Continuar la guía' : 'Empezar la guía'
}

/**
 * La guía en el Inicio. Mientras falte algún tema invita a seguir; al completarla se queda como
 * «Completada» para poder volver a leerla. Si la guía no carga, no estorba: no aparece y el resto
 * del Inicio sigue funcionando.
 */
export function GuiaInduccionCard() {
  const guia = useGuiaInduccion()
  const idTitulo = useId()
  if (!guia.data) return null

  const avance = calcularAvance(guia.data)
  if (avance.total === 0) return null

  const borde = avance.completa ? 'border-hairline' : 'border-primary'
  const icono = avance.completa ? 'bg-success-soft text-success' : 'bg-primary-soft text-primary'

  return (
    <section
      aria-labelledby={idTitulo}
      className={`flex flex-col gap-3 rounded-lg border bg-surface p-4 shadow-card ${borde}`}
    >
      <div className="flex items-center gap-3">
        <span className={`flex size-11 shrink-0 rounded-sm ${icono}`}>
          <GraduationCap aria-hidden="true" className="m-auto size-6" />
        </span>
        <div className="flex min-w-0 flex-col">
          <h2 id={idTitulo} className="text-body font-semibold text-ink">
            Su guía de inducción
          </h2>
          <EstadoGuia avance={avance} />
        </div>
      </div>
      <BarraAvance avance={avance} className="h-2" />
      <Link
        to="/induccion"
        className="inline-flex min-h-touch items-center justify-center gap-2 rounded-md bg-primary-soft px-4 text-body font-semibold text-primary transition duration-150 ease-press hover:bg-surface-hover active:translate-y-px"
      >
        {textoDelEnlace(avance)}
        <ChevronRight aria-hidden="true" className="size-5" />
      </Link>
    </section>
  )
}
