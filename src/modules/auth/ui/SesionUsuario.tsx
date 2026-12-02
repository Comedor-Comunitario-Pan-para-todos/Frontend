import { LogOut } from 'lucide-react'
import type { ReactNode } from 'react'
import { NOMBRE_DE_ROL } from '@/modules/auth/domain/nombreDeRol.ts'
import { Boton } from '@/shared/ui/Boton.tsx'
import { useAuth } from './contextoAuth.ts'

interface SesionUsuarioProps {
  readonly menu?: ReactNode
  /** Botones junto a «Salir», como la campana de avisos. */
  readonly acciones?: ReactNode
}

export function SesionUsuario({ menu, acciones }: SesionUsuarioProps) {
  const { usuario, cerrarSesion } = useAuth()

  if (usuario === null) return null

  return (
    <header className="flex items-center justify-between gap-2 border-b border-hairline bg-surface px-gutter py-2 md:px-8 lg:fixed lg:bottom-0 lg:left-4 lg:z-20 lg:w-56 lg:flex-col lg:items-stretch lg:border-t lg:border-b-0 lg:p-0 lg:pt-4 lg:pb-6 print:hidden">
      <div className="flex min-w-0 items-center gap-3">
        {menu}
        <div className="min-w-0 lg:px-4">
          <p className="truncate text-body font-semibold text-ink">{usuario.nombreCompleto}</p>
          <p className="truncate text-label text-ink-secondary">{NOMBRE_DE_ROL[usuario.rol]}</p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 lg:flex-col lg:items-stretch">
        {acciones}
        <div className={menu ? 'hidden lg:flex lg:flex-col' : 'contents'}>
          <Boton variante="secundario" onClick={cerrarSesion} className="shrink-0">
            <LogOut aria-hidden="true" className="size-5" />
            Salir
          </Boton>
        </div>
      </div>
    </header>
  )
}
