import { Outlet, ScrollRestoration, useLocation } from 'react-router'
import { SesionUsuario } from '@/modules/auth/ui/SesionUsuario.tsx'
import { ConstanciaProvider } from '@/shared/ui/constancia/ConstanciaProvider.tsx'
import { MenuCabecera } from './MenuCabecera.tsx'
import { NavegacionPrincipal } from './NavegacionPrincipal.tsx'
import { useOpcionesDeMenu } from './useOpcionesDeMenu.ts'

export function LayoutPrincipal() {
  const { pathname } = useLocation()
  const opciones = useOpcionesDeMenu()

  return (
    <ConstanciaProvider pantalla={pathname}>
      <div className="lg:pl-64 print:pl-0">
        <SesionUsuario
          menu={opciones.length > 0 ? <MenuCabecera opciones={opciones} /> : undefined}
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
