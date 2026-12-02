import { Outlet, type RouteObject } from 'react-router'
import { ConPermiso } from '@/modules/auth/ui/ConPermiso.tsx'
import { RutaProtegida } from '@/modules/auth/ui/RutaProtegida.tsx'
import { PantallaCarga } from '@/shared/ui/PantallaCarga.tsx'
import { LayoutPrincipal } from './layout/LayoutPrincipal.tsx'
import { MODULOS } from './modulos.ts'
import { PaginaError } from './paginas/PaginaError.tsx'
import { PaginaInicio } from './paginas/PaginaInicio.tsx'
import { PaginaNoEncontrada } from './paginas/PaginaNoEncontrada.tsx'
import { PaginaProximamente } from './paginas/PaginaProximamente.tsx'
import { PaginaSinAcceso } from './paginas/PaginaSinAcceso.tsx'

// Si falla el propio layout no hay menú ni márgenes.
const ERROR_SIN_LAYOUT = (
  <main className="px-gutter py-8">
    <PaginaError />
  </main>
)

// Páginas ya construidas de cada módulo. Los que no aparecen aquí muestran "Próximamente".
const PAGINAS_DE_MODULO: Readonly<Record<string, RouteObject[]>> = {
  '/': [{ index: true, element: <PaginaInicio /> }],
  '/turnos': [
    {
      index: true,
      lazy: async () => {
        const { PaginaTurnos } = await import('@/modules/turnos/ui/fila/PaginaTurnos.tsx')
        return { Component: PaginaTurnos }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
  ],
  '/beneficiarios': [
    {
      index: true,
      lazy: async () => {
        const { PaginaBeneficiarios } =
          await import('@/modules/beneficiarios/ui/padron/PaginaBeneficiarios.tsx')
        return { Component: PaginaBeneficiarios }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
    {
      path: 'nuevo',
      lazy: async () => {
        const { PaginaRegistro } =
          await import('@/modules/beneficiarios/ui/registro/PaginaRegistro.tsx')
        return { Component: PaginaRegistro }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
    {
      path: ':id',
      lazy: async () => {
        const { PaginaFicha } = await import('@/modules/beneficiarios/ui/ficha/PaginaFicha.tsx')
        return { Component: PaginaFicha }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
    {
      path: ':id/completar',
      lazy: async () => {
        const { PaginaCompletar } =
          await import('@/modules/beneficiarios/ui/completar/PaginaCompletar.tsx')
        return { Component: PaginaCompletar }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
    {
      path: ':id/actualizar',
      lazy: async () => {
        const { PaginaActualizar } =
          await import('@/modules/beneficiarios/ui/actualizar/PaginaActualizar.tsx')
        return { Component: PaginaActualizar }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
    {
      path: ':id/tutor',
      element: (
        <ConPermiso permiso="beneficiarios.gestionarTutor" alternativa={<PaginaSinAcceso />}>
          <Outlet />
        </ConPermiso>
      ),
      children: [
        {
          index: true,
          lazy: async () => {
            const { PaginaTutor } = await import('@/modules/beneficiarios/ui/tutor/PaginaTutor.tsx')
            return { Component: PaginaTutor }
          },
          hydrateFallbackElement: <PantallaCarga />,
        },
      ],
    },
  ],
  '/inventario': [
    {
      index: true,
      lazy: async () => {
        const { PaginaInventario } =
          await import('@/modules/inventario/ui/lista/PaginaInventario.tsx')
        return { Component: PaginaInventario }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
    {
      path: 'descartes',
      lazy: async () => {
        const { PaginaDescartes } =
          await import('@/modules/descartes/ui/historial/PaginaDescartes.tsx')
        return { Component: PaginaDescartes }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
    {
      path: 'frio',
      element: (
        <ConPermiso permiso="inventario.reportarFrio" alternativa={<PaginaSinAcceso />}>
          <Outlet />
        </ConPermiso>
      ),
      children: [
        {
          index: true,
          lazy: async () => {
            const { PaginaCadenaFrio } =
              await import('@/modules/cadenaFrio/ui/equipos/PaginaCadenaFrio.tsx')
            return { Component: PaginaCadenaFrio }
          },
          hydrateFallbackElement: <PantallaCarga />,
        },
      ],
    },
  ],
  '/reportes': [
    {
      index: true,
      lazy: async () => {
        const { PaginaReportesSegunRol } = await import('./paginas/PaginaReportesSegunRol.tsx')
        return { Component: PaginaReportesSegunRol }
      },
      hydrateFallbackElement: <PantallaCarga />,
    },
    {
      path: 'gestion',
      element: (
        <ConPermiso permiso="reportes.verGestion" alternativa={<PaginaSinAcceso />}>
          <Outlet />
        </ConPermiso>
      ),
      children: [
        {
          index: true,
          lazy: async () => {
            const { PaginaGestion } =
              await import('@/modules/reportes/ui/gestion/PaginaGestion.tsx')
            return { Component: PaginaGestion }
          },
          hydrateFallbackElement: <PantallaCarga />,
        },
      ],
    },
    {
      path: 'balance',
      element: (
        <ConPermiso permiso="reportes.verBalance" alternativa={<PaginaSinAcceso />}>
          <Outlet />
        </ConPermiso>
      ),
      children: [
        {
          index: true,
          lazy: async () => {
            const { PaginaBalance } =
              await import('@/modules/reportes/ui/balance/PaginaBalance.tsx')
            return { Component: PaginaBalance }
          },
          hydrateFallbackElement: <PantallaCarga />,
        },
      ],
    },
    {
      path: 'retencion',
      element: (
        <ConPermiso permiso="retencion.gestionar" alternativa={<PaginaSinAcceso />}>
          <Outlet />
        </ConPermiso>
      ),
      children: [
        {
          index: true,
          lazy: async () => {
            const { PaginaRetencion } =
              await import('@/modules/retencion/ui/principal/PaginaRetencion.tsx')
            return { Component: PaginaRetencion }
          },
          hydrateFallbackElement: <PantallaCarga />,
        },
        {
          path: 'cambiar',
          lazy: async () => {
            const { PaginaCambiarPlazos } =
              await import('@/modules/retencion/ui/cambiar/PaginaCambiarPlazos.tsx')
            return { Component: PaginaCambiarPlazos }
          },
          hydrateFallbackElement: <PantallaCarga />,
        },
      ],
    },
  ],
}

export const rutas: RouteObject[] = [
  {
    path: '/login',
    lazy: async () => {
      const { PaginaLogin } = await import('@/modules/auth/ui/PaginaLogin.tsx')
      return { Component: PaginaLogin }
    },
    hydrateFallbackElement: <PantallaCarga />,
    errorElement: ERROR_SIN_LAYOUT,
  },
  {
    path: '/',
    element: (
      <RutaProtegida>
        <LayoutPrincipal />
      </RutaProtegida>
    ),
    errorElement: ERROR_SIN_LAYOUT,
    children: [
      {
        errorElement: <PaginaError />,
        children: [
          // El permiso del módulo cubre también todas sus páginas internas.
          ...MODULOS.map(({ ruta, nombre, permiso }) => {
            const paginas = PAGINAS_DE_MODULO[ruta]

            return {
              path: ruta,
              element: (
                <ConPermiso permiso={permiso} alternativa={<PaginaSinAcceso />}>
                  {paginas ? <Outlet /> : <PaginaProximamente modulo={nombre} />}
                </ConPermiso>
              ),
              children: paginas,
            }
          }),
          // La guía de inducción no está en el menú: se entra desde el Inicio (RF-15).
          {
            path: '/induccion',
            element: (
              <ConPermiso permiso="induccion.ver" alternativa={<PaginaSinAcceso />}>
                <Outlet />
              </ConPermiso>
            ),
            children: [
              {
                index: true,
                lazy: async () => {
                  const { PaginaInduccion } =
                    await import('@/modules/induccion/ui/guia/PaginaInduccion.tsx')
                  return { Component: PaginaInduccion }
                },
                hydrateFallbackElement: <PantallaCarga />,
              },
            ],
          },
          {
            path: '/cuentas',
            element: (
              <ConPermiso permiso="cuentas.gestionar" alternativa={<PaginaSinAcceso />}>
                <Outlet />
              </ConPermiso>
            ),
            children: [
              {
                index: true,
                lazy: async () => {
                  const { PaginaCuentas } =
                    await import('@/modules/cuentas/ui/lista/PaginaCuentas.tsx')
                  return { Component: PaginaCuentas }
                },
                hydrateFallbackElement: <PantallaCarga />,
              },
            ],
          },
          {
            path: '/convocatorias',
            element: (
              <ConPermiso permiso="convocatorias.ver" alternativa={<PaginaSinAcceso />}>
                <Outlet />
              </ConPermiso>
            ),
            children: [
              {
                index: true,
                lazy: async () => {
                  const { PaginaConvocatoriasSegunRol } =
                    await import('./paginas/PaginaConvocatoriasSegunRol.tsx')
                  return { Component: PaginaConvocatoriasSegunRol }
                },
                hydrateFallbackElement: <PantallaCarga />,
              },
              {
                element: (
                  <ConPermiso permiso="convocatorias.publicar" alternativa={<PaginaSinAcceso />}>
                    <Outlet />
                  </ConPermiso>
                ),
                children: [
                  {
                    path: 'nueva',
                    lazy: async () => {
                      const { PaginaPublicar } =
                        await import('@/modules/convocatorias/ui/publicar/PaginaPublicar.tsx')
                      return { Component: PaginaPublicar }
                    },
                    hydrateFallbackElement: <PantallaCarga />,
                  },
                  {
                    path: ':id',
                    lazy: async () => {
                      const { PaginaDetalle } =
                        await import('@/modules/convocatorias/ui/detalle/PaginaDetalle.tsx')
                      return { Component: PaginaDetalle }
                    },
                    hydrateFallbackElement: <PantallaCarga />,
                  },
                ],
              },
            ],
          },
          { path: '*', element: <PaginaNoEncontrada /> },
        ],
      },
    ],
  },
]
