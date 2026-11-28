import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import { ROLES, type Rol } from '@/modules/auth/domain/Usuario.ts'
import type { EstadoBuscado } from '@/modules/cuentas/domain/filtroCuentas.ts'
import { CampoSeleccion } from '@/shared/ui/CampoSeleccion.tsx'
import type { ListaDeCuentas } from './useCuentas.ts'

const TODOS_LOS_ROLES = ''

const OPCIONES_ROL = [
  { valor: TODOS_LOS_ROLES, etiqueta: 'Todos' },
  ...ROLES.map((rol) => ({ valor: rol, etiqueta: NOMBRE_DE_ROL[rol] })),
]

const OPCIONES_ESTADO: readonly { valor: EstadoBuscado; etiqueta: string }[] = [
  { valor: 'todas', etiqueta: 'Todas' },
  { valor: 'activas', etiqueta: 'Activas' },
  { valor: 'inactivas', etiqueta: 'Inactivas' },
]

function aRol(valor: string): Rol | null {
  return ROLES.find((rol) => rol === valor) ?? null
}

function aEstado(valor: string): EstadoBuscado {
  return OPCIONES_ESTADO.find((opcion) => opcion.valor === valor)?.valor ?? 'todas'
}

export function FiltrosCuentas({ lista }: { readonly lista: ListaDeCuentas }) {
  return (
    <div className="grid gap-2 sm:grid-cols-2 md:flex md:gap-3">
      <CampoSeleccion
        etiqueta="Rol"
        opciones={OPCIONES_ROL}
        value={lista.rol ?? TODOS_LOS_ROLES}
        onChange={(evento) => lista.cambiarRol(aRol(evento.target.value))}
        className="md:w-48"
      />
      <CampoSeleccion
        etiqueta="Estado"
        opciones={OPCIONES_ESTADO}
        value={lista.estadoBuscado}
        onChange={(evento) => lista.cambiarEstadoBuscado(aEstado(evento.target.value))}
        className="md:w-40"
      />
    </div>
  )
}
