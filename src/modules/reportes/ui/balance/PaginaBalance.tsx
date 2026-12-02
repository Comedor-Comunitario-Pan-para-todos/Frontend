import { ArrowLeft, ChartColumn, LoaderCircle, RotateCw, WifiOff } from 'lucide-react'
import { Link } from 'react-router'
import { usePermiso } from '@/modules/auth/ui/usePermiso.ts'
import { sinMovimientos } from '@/modules/reportes/domain/balanceDelMes.ts'
import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'
import { nombreDelPeriodo } from '@/modules/reportes/ui/gestion/nombreDelPeriodo.ts'
import { SelectorPeriodo } from '@/modules/reportes/ui/gestion/SelectorPeriodo.tsx'
import { Alerta } from '@/shared/ui/Alerta.tsx'
import { AvisoCentrado } from '@/shared/ui/AvisoCentrado.tsx'
import { Boton } from '@/shared/ui/Boton.tsx'
import { CifrasDelBalance } from './CifrasDelBalance.tsx'
import { TablaPorUnidad } from './TablaPorUnidad.tsx'
import { useBalanceDonaciones } from './useBalanceDonaciones.ts'

function SinMovimientos({ balance, mes }: { balance: BalanceDonaciones; mes: string }) {
  return balance.alcance === 'DONANTE' ? (
    <AvisoCentrado icono={ChartColumn} tono="neutro" titulo={`No entregó donaciones en ${mes}`}>
      Cuando el comedor reciba una donación suya, aparecerá aquí.
    </AvisoCentrado>
  ) : (
    <AvisoCentrado icono={ChartColumn} tono="neutro" titulo={`Sin movimientos en ${mes}`}>
      Ese mes no se recibieron donaciones ni se registraron usos ni descartes.
    </AvisoCentrado>
  )
}

/**
 * Balance de donaciones (RF-17, HU-21): lo recibido, lo usado en cocina y lo descartado del
 * mes. La Coordinadora y el Presidente de la JAC ven el del comedor; el Donante, solo el suyo.
 */
export function PaginaBalance() {
  const delDonante = usePermiso('aportes.ver')
  const consulta = useBalanceDonaciones()
  const { balance, estado, buscando } = consulta
  const mes = nombreDelPeriodo(consulta.periodo)

  return (
    <div className="mx-auto flex w-full max-w-wide flex-col gap-6">
      {!delDonante && (
        <Link
          to="/reportes"
          className="-ml-2 inline-flex min-h-touch items-center gap-2 self-start rounded-md px-2 text-body font-medium text-ink transition duration-150 ease-press hover:bg-surface-hover"
        >
          <ArrowLeft aria-hidden="true" className="size-5 text-primary" />
          Volver a reportes
        </Link>
      )}

      <header className="flex flex-col gap-2">
        <h1 className="text-heading font-semibold text-ink">
          {delDonante ? 'Balance de sus donaciones' : 'Balance de donaciones'}
        </h1>
        <p className="text-body text-ink-secondary">
          {delDonante
            ? 'Lo que el comedor recibió de usted, mes a mes.'
            : 'Lo que entró, lo que se usó en cocina y lo que se descartó en el mes.'}
        </p>
      </header>

      <div className="md:max-w-narrow">
        <SelectorPeriodo
          etiqueta="Mes del balance"
          periodo={consulta.periodo}
          alCambiar={consulta.cambiarPeriodo}
        />
      </div>

      {delDonante ? (
        <Alerta tipo="privacidad" titulo="Solo usted ve estas cifras">
          A los demás usuarios no se les muestra su nombre ni su marca.
        </Alerta>
      ) : (
        <Alerta tipo="privacidad" titulo="Solo cifras del comedor (Ley 1581)">
          No muestra a quién se entregó cada alimento ni la marca de quien donó lo que se descartó.
        </Alerta>
      )}

      <section aria-label={`Balance de ${mes}`} className="flex flex-col gap-4">
        <p role="status" className="flex min-h-6 items-center gap-2 text-body text-ink-secondary">
          {(estado === 'cargando' || buscando) && (
            <LoaderCircle aria-hidden="true" className="size-4 shrink-0 animate-spin" />
          )}
          {estado === 'cargando' && 'Cargando balance…'}
          {estado === 'listo' && (buscando ? 'Buscando…' : `Balance de ${mes}`)}
        </p>

        {estado === 'error' && (
          <AvisoCentrado
            icono={WifiOff}
            tono="peligro"
            titulo="No se pudo cargar el balance"
            accion={
              <Boton
                variante="secundario"
                cargando={consulta.reintentando}
                onClick={consulta.reintentar}
                className="w-full md:w-auto"
              >
                {!consulta.reintentando && <RotateCw aria-hidden="true" className="size-5" />}
                Reintentar
              </Boton>
            }
          >
            Revise la conexión y vuelva a intentarlo.
          </AvisoCentrado>
        )}

        {estado === 'listo' && balance && (
          <div
            aria-busy={buscando || undefined}
            className={`flex flex-col gap-4 transition-opacity duration-150 ${buscando ? 'opacity-60' : ''}`}
          >
            {sinMovimientos(balance) ? (
              <SinMovimientos balance={balance} mes={mes} />
            ) : (
              <>
                <CifrasDelBalance balance={balance} />
                <TablaPorUnidad balance={balance} />
              </>
            )}
          </div>
        )}
      </section>
    </div>
  )
}
