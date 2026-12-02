import { ChefHat, HandHeart, Scale, Trash2 } from 'lucide-react'
import type { BalanceDonaciones } from '@/modules/reportes/domain/BalanceDonaciones.ts'
import { CifraDelBalance } from './CifraDelBalance.tsx'

export function CifrasDelBalance({ balance }: { readonly balance: BalanceDonaciones }) {
  if (balance.alcance === 'DONANTE') {
    return (
      <ul className="grid grid-cols-2 gap-3">
        <CifraDelBalance
          icono={HandHeart}
          tono="primario"
          titulo="Donaciones entregadas"
          valor={balance.donacionesRecibidas}
          detalle="En el mes"
        />
        <CifraDelBalance
          icono={Scale}
          tono="primario"
          titulo="Kilos entregados"
          valor={balance.kilosRecibidos}
          detalle="Según la báscula del comedor"
        />
      </ul>
    )
  }

  return (
    <ul className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <CifraDelBalance
        icono={HandHeart}
        tono="primario"
        titulo="Donaciones recibidas"
        valor={balance.donacionesRecibidas}
        detalle="En el mes"
      />
      <CifraDelBalance
        icono={Scale}
        tono="primario"
        titulo="Kilos recibidos"
        valor={balance.kilosRecibidos}
        detalle="Según la báscula"
      />
      <CifraDelBalance
        icono={ChefHat}
        tono="exito"
        titulo="Usos en cocina"
        valor={balance.usosRegistrados}
        detalle="Salidas registradas"
      />
      <CifraDelBalance
        icono={Trash2}
        tono="aviso"
        titulo="Descartes registrados"
        valor={balance.descartesRegistrados}
        detalle="Alimentos dados de baja"
      />
    </ul>
  )
}
