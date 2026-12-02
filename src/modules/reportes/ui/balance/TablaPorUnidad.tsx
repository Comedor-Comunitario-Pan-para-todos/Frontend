import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'
import { filasDelBalance } from '@/modules/reportes/domain/balanceDelMes.ts'
import { formatearNumero, nombreDeUnidadEnTabla } from './textosDelBalance.ts'

const NOTA_DEL_COMEDOR =
  'Lo usado y lo descartado cuenta todo el inventario del mes, no solo lo que llegó como donación.'
const NOTA_DEL_DONANTE =
  'Lo usado en cocina y lo descartado todavía no se separa por donante, por eso aquí solo aparece lo recibido.'

const CELDA_NUMERO = 'py-3 pl-2 text-right font-mono text-body'

export function TablaPorUnidad({ balance }: { readonly balance: BalanceDonaciones }) {
  const delDonante = balance.alcance === 'DONANTE'

  return (
    <section
      aria-labelledby="titulo-por-unidad"
      className="flex flex-col gap-3 rounded-lg border border-hairline bg-surface p-4 shadow-card"
    >
      <h2 id="titulo-por-unidad" className="text-title font-semibold text-ink">
        Por unidad de medida
      </h2>

      <table className="w-full border-collapse text-ink">
        <thead>
          <tr className="text-label font-medium text-ink-secondary">
            <th scope="col" className="pb-2 text-left font-medium">
              Unidad
            </th>
            <th scope="col" className="pb-2 pl-2 text-right font-medium">
              Recibido
            </th>
            {!delDonante && (
              <>
                <th scope="col" className="pb-2 pl-2 text-right font-medium">
                  Usado
                </th>
                <th scope="col" className="pb-2 pl-2 text-right font-medium">
                  Descartado
                </th>
              </>
            )}
          </tr>
        </thead>
        <tbody>
          {filasDelBalance(balance).map(({ unidad, recibido, usado, descartado }) => (
            <tr key={unidad} className="border-t border-hairline">
              <th scope="row" className="py-3 text-left text-body font-medium">
                {nombreDeUnidadEnTabla(unidad)}
              </th>
              <td className={CELDA_NUMERO}>{formatearNumero(recibido)}</td>
              {!delDonante && (
                <>
                  <td className={CELDA_NUMERO}>{formatearNumero(usado)}</td>
                  <td className={`${CELDA_NUMERO} text-warning`}>{formatearNumero(descartado)}</td>
                </>
              )}
            </tr>
          ))}
        </tbody>
      </table>

      <p className="border-t border-hairline pt-3 text-label text-ink-secondary">
        {delDonante ? NOTA_DEL_DONANTE : NOTA_DEL_COMEDOR}
      </p>
    </section>
  )
}
