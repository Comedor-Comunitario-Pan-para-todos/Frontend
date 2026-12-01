import type { AsistenciaDiaria } from '@/modules/reportes/domain/ReporteGestion.ts'
import { marcasDelEje } from './marcasDelEje.ts'
import { numeroDelDia } from './textosDelDia.ts'

const ARRIBA = 12
const ALTO_DEL_AREA = 176
const ALTO = ARRIBA + ALTO_DEL_AREA + 28
const ANCHO_DEL_EJE = 40
const ANCHO_POR_DIA = 36
const ANCHO_DE_BARRA = 24
const RADIO = 4

interface BarrasDeAsistenciaProps {
  readonly dias: readonly AsistenciaDiaria[]
  readonly senalada: string
  readonly alSenalar: (fecha: string | null) => void
}

export function BarrasDeAsistencia({ dias, senalada, alSenalar }: BarrasDeAsistenciaProps) {
  const marcas = marcasDelEje(Math.max(...dias.map((dia) => dia.turnosAtendidos)))
  const tope = marcas.at(-1) || 1
  const alturaDe = (valor: number) => (valor / tope) * ALTO_DEL_AREA
  const yDe = (valor: number) => ARRIBA + ALTO_DEL_AREA - alturaDe(valor)
  const anchoPorDia = 100 / dias.length

  return (
    <div aria-hidden="true" className="flex overflow-x-auto print:overflow-visible">
      <svg width={ANCHO_DEL_EJE} height={ALTO} className="sticky left-0 shrink-0 bg-surface">
        {marcas.map((marca) => (
          <text
            key={marca}
            x={ANCHO_DEL_EJE - 8}
            y={yDe(marca)}
            textAnchor="end"
            dominantBaseline="middle"
            className="fill-ink-muted font-mono text-caption"
          >
            {marca}
          </text>
        ))}
      </svg>

      <svg
        width={dias.length * ANCHO_POR_DIA}
        height={ALTO}
        className="shrink-0 grow print:min-w-0 print:flex-1"
        onPointerLeave={() => alSenalar(null)}
      >
        {marcas.map((marca) => (
          <line
            key={marca}
            x1="0"
            x2="100%"
            y1={yDe(marca)}
            y2={yDe(marca)}
            className="stroke-hairline"
          />
        ))}

        {dias.map((dia, indice) => {
          const altura = alturaDe(dia.turnosAtendidos)
          const y = yDe(dia.turnosAtendidos)
          const esSenalada = dia.fecha === senalada
          return (
            <svg
              key={dia.fecha}
              x={`${indice * anchoPorDia}%`}
              width={`${anchoPorDia}%`}
              height={ALTO}
              overflow="visible"
              data-fecha={dia.fecha}
              onPointerEnter={() => alSenalar(dia.fecha)}
              onClick={() => alSenalar(dia.fecha)}
            >
              <rect
                width="100%"
                height={ARRIBA + ALTO_DEL_AREA}
                className={esSenalada ? 'fill-surface-subtle' : 'fill-surface opacity-0'}
              />
              {altura > 0 && (
                <g transform={`translate(${-ANCHO_DE_BARRA / 2} 0)`}>
                  <rect
                    x="50%"
                    y={y}
                    width={ANCHO_DE_BARRA}
                    height={altura}
                    rx={Math.min(RADIO, altura / 2)}
                    className="fill-primary"
                  />
                  <rect
                    x="50%"
                    y={y + altura / 2}
                    width={ANCHO_DE_BARRA}
                    height={altura / 2}
                    className="fill-primary"
                  />
                </g>
              )}
              <text
                x="50%"
                y={ALTO - 8}
                textAnchor="middle"
                className={`font-mono text-caption ${esSenalada ? 'fill-ink font-bold' : 'fill-ink-muted'}`}
              >
                {numeroDelDia(dia.fecha)}
              </text>
            </svg>
          )
        })}
      </svg>
    </div>
  )
}
