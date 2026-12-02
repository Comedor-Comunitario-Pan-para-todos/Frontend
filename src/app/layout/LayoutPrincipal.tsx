import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { usePermiso } from '@/modules/auth/index.ts'
import { SesionUsuario } from '@/modules/auth/ui/SesionUsuario.tsx'
import { BotonAvisos } from '@/modules/avisos/index.ts'
import { ConstanciaProvider } from '@/shared/ui/constancia/ConstanciaProvider.tsx'
import { MenuCabecera } from './MenuCabecera.tsx'
import { NavegacionPrincipal } from './NavegacionPrincipal.tsx'
import { useOpcionesDeMenu } from './useOpcionesDeMenu.ts'

export function LayoutPrincipal() {
  const { pathname } = useLocation()
  const opciones = useOpcionesDeMenu()
  const veAvisos = usePermiso('inventario.verAvisos')

  return (
    <ConstanciaProvider pantalla={pathname}>
      <div className="lg:pl-64 print:pl-0">
        <SesionUsuario
          menu={opciones.length > 0 ? <MenuCabecera opciones={opciones} /> : undefined}
          acciones={veAvisos ? <BotonAvisos /> : undefined}
        />
        <NavegacionPrincipal opciones={opciones} />
        <main className="mx-auto w-full max-w-wide px-gutter pt-8 pb-24 md:px-8 lg:pt-12 lg:pb-8 print:p-0">
          <Outlet />
        </main>
      </div>
      <ScrollRestoration />
    </ConstanciaProvider>
  )
}
