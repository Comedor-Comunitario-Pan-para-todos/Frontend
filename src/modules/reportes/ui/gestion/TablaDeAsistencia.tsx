import type { AsistenciaDiaria } from '@/modules/reportes/domain/ReporteGestion.ts'
import { nombreDelDia } from './textosDelDia.ts'

export function TablaDeAsistencia({ dias }: { readonly dias: readonly AsistenciaDiaria[] }) {
  return (
    <table className="sr-only">
      <caption>Raciones entregadas por día</caption>
      <thead>
        <tr>
          <th scope="col">Día</th>
          <th scope="col">Raciones entregadas</th>
          <th scope="col">Turnos entregados</th>
        </tr>
      </thead>
      <tbody>
        {dias.map((dia) => (
          <tr key={dia.fecha}>
            <th scope="row">{nombreDelDia(dia.fecha)}</th>
            <td>{dia.turnosAtendidos}</td>
            <td>{dia.turnosEmitidos}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
