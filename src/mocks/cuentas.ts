import { http, HttpResponse } from 'msw'
import { ROLES, type Rol } from '@/modules/auth/domain/Usuario.ts'
import { demora } from './demora.ts'
import { esCargaDePagina, texto } from './lecturaDePeticion.ts'
import { nuevoId } from './nuevoId.ts'
import { camposDesconocidos, errorNest, solicitudInvalida } from './respuestasNest.ts'

// Simula el módulo `usuarios` del backend en memoria; al recargar vuelve al inicio.

interface UsuarioBase {
  readonly id: string
  readonly email: string
  readonly nombreCompleto: string
  readonly rol: Rol
  readonly activo: boolean
}

interface CuentaMock extends UsuarioBase {
  readonly createdAt: string
  readonly updatedAt: string
}

type Identificar = (
  autorizacion: string | null,
) => { readonly id: string; readonly rol: Rol } | undefined

const OTRAS_CUENTAS: readonly UsuarioBase[] = [
  otra('ana.torres@comedor.test', 'Ana Torres', 'COORDINADORA'),
  otra('carlos.restrepo@comedor.test', 'Carlos Restrepo', 'VOLUNTARIO'),
  otra('marta.gomez@comedor.test', 'Marta Gómez', 'VOLUNTARIO'),
  otra('ernesto.morales@comedor.test', 'Ernesto Morales', 'VOLUNTARIO'),
  otra('silvio.arango@comedor.test', 'Silvio Arango', 'VOLUNTARIO'),
  otra('luz.henao@comedor.test', 'Luz Dary Henao', 'VOLUNTARIO'),
  otra('jorge.ramirez@jac.test', 'Jorge Ramírez', 'PRESIDENTE_JAC', false),
  otra('donaciones@laespiga.test', 'Panadería La Espiga', 'DONANTE', false),
  otra('contacto@fruver.test', 'Fruver El Paisa', 'DONANTE'),
]

function otra(email: string, nombreCompleto: string, rol: Rol, activo = true): UsuarioBase {
  return { id: `cuenta-${email.split('@')[0]}`, email, nombreCompleto, rol, activo }
}

function haceDias(dias: number): string {
  const fecha = new Date()
  fecha.setDate(fecha.getDate() - dias)
  return fecha.toISOString()
}

function conFechas(usuario: UsuarioBase, posicion: number): CuentaMock {
  return { ...usuario, createdAt: haceDias(60 - posicion), updatedAt: haceDias(posicion % 9) }
}

const CAMPOS_CREACION = ['email', 'password', 'nombreCompleto', 'rol']
const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

let semilla: readonly CuentaMock[] = []
let cuentas: CuentaMock[] = []

export function reiniciarCuentasMock(): void {
  cuentas = [...semilla]
}

export function coordinadorasActivasMock(): CuentaMock[] {
  return cuentas.filter((cuenta) => cuenta.activo && cuenta.rol === 'COORDINADORA')
}

function erroresDeCreacion(cuerpo: Record<string, unknown>): string[] {
  const errores = camposDesconocidos(cuerpo, CAMPOS_CREACION)
  if (!CORREO.test(texto(cuerpo.email))) errores.push('El correo electrónico no es válido')
  if (typeof cuerpo.password !== 'string' || cuerpo.password.length < 8) {
    errores.push('La contraseña debe tener al menos 8 caracteres')
  }
  if (texto(cuerpo.nombreCompleto) === '') errores.push('El nombre completo es requerido')
  if (!ROLES.some((rol) => rol === cuerpo.rol)) errores.push('El rol especificado no es válido')
  return errores
}

const CAMPOS_EDICION = ['email', 'nombreCompleto', 'rol']

function erroresDeEdicion(cuerpo: Record<string, unknown>): string[] {
  const errores = camposDesconocidos(cuerpo, CAMPOS_EDICION)
  if ('email' in cuerpo && !CORREO.test(texto(cuerpo.email))) {
    errores.push('El correo electrónico no es válido')
  }
  if ('nombreCompleto' in cuerpo && texto(cuerpo.nombreCompleto) === '') {
    errores.push('El nombre completo es requerido')
  }
  if ('rol' in cuerpo && !ROLES.some((rol) => rol === cuerpo.rol)) {
    errores.push('El rol especificado no es válido')
  }
  return errores
}

function quedaOtraCoordinadora(excepto: string): boolean {
  return cuentas.some((c) => c.id !== excepto && c.activo && c.rol === 'COORDINADORA')
}

function noEncontrada(id: string) {
  return errorNest(404, `Usuario con ID ${id} no encontrado`, 'Not Found')
}

function cambiarEstado(cuenta: CuentaMock, activo: boolean): CuentaMock {
  const cambiada = { ...cuenta, activo, updatedAt: new Date().toISOString() }
  cuentas = cuentas.map((c) => (c.id === cuenta.id ? cambiada : c))
  return cambiada
}

function numero(valor: string | null, porDefecto: number): number {
  const leido = Number(valor ?? porDefecto)
  return Number.isInteger(leido) && leido > 0 ? leido : porDefecto
}

export function crearHandlersCuentas(
  identificar: Identificar,
  usuariosDeLogin: readonly UsuarioBase[],
) {
  semilla = [...usuariosDeLogin, ...OTRAS_CUENTAS].map(conFechas)
  reiniciarCuentasMock()

  function rechazoDeAcceso(request: Request) {
    const usuario = identificar(request.headers.get('Authorization'))
    if (!usuario) return errorNest(401, 'Unauthorized', 'Unauthorized')
    if (usuario.rol !== 'COORDINADORA') return errorNest(403, 'Forbidden resource', 'Forbidden')
    return null
  }

  function correoRepetido() {
    return errorNest(409, 'Ya existe un usuario con este correo electrónico', 'Conflict')
  }

  function ultimaCoordinadora() {
    return errorNest(409, 'Debe existir al menos una COORDINADORA activa en el sistema', 'Conflict')
  }

  return [
    http.get('*/usuarios', async ({ request }) => {
      if (esCargaDePagina(request)) return
      await demora()
      const rechazo = rechazoDeAcceso(request)
      if (rechazo) return rechazo

      const parametros = new URL(request.url).searchParams
      const pagina = numero(parametros.get('page'), 1)
      const limite = Math.min(100, numero(parametros.get('limit'), 10))
      const busqueda = (parametros.get('search') ?? '').toLowerCase()
      const rol = parametros.get('rol')
      const activo = parametros.get('activo')

      const filtradas = cuentas
        .filter((c) => `${c.nombreCompleto} ${c.email}`.toLowerCase().includes(busqueda))
        .filter((c) => rol === null || c.rol === rol)
        .filter((c) => activo === null || String(c.activo) === activo)
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))

      return HttpResponse.json({
        data: filtradas.slice((pagina - 1) * limite, pagina * limite),
        meta: {
          total: filtradas.length,
          page: pagina,
          limit: limite,
          totalPages: Math.ceil(filtradas.length / limite),
        },
      })
    }),

    http.post('*/usuarios', async ({ request }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request)
      if (rechazo) return rechazo

      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = erroresDeCreacion(cuerpo)
      if (errores.length > 0) return solicitudInvalida(errores)
      const email = texto(cuerpo.email).toLowerCase()
      if (cuentas.some((cuenta) => cuenta.email === email)) return correoRepetido()

      const ahora = new Date().toISOString()
      const nueva: CuentaMock = {
        id: nuevoId(),
        email,
        nombreCompleto: texto(cuerpo.nombreCompleto),
        rol: cuerpo.rol as Rol,
        activo: true,
        createdAt: ahora,
        updatedAt: ahora,
      }
      cuentas = [nueva, ...cuentas]
      return HttpResponse.json(nueva, { status: 201 })
    }),

    http.patch('*/usuarios/:id', async ({ request, params }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request)
      if (rechazo) return rechazo

      const id = String(params.id)
      const cuenta = cuentas.find((c) => c.id === id)
      if (!cuenta) return noEncontrada(id)
      const cuerpo = (await request.json()) as Record<string, unknown>
      const errores = erroresDeEdicion(cuerpo)
      if (errores.length > 0) return solicitudInvalida(errores)

      const email = 'email' in cuerpo ? texto(cuerpo.email).toLowerCase() : cuenta.email
      if (email !== cuenta.email && cuentas.some((c) => c.email === email)) {
        return correoRepetido()
      }
      const rol = 'rol' in cuerpo ? (cuerpo.rol as Rol) : cuenta.rol
      if (rol !== cuenta.rol) {
        if (identificar(request.headers.get('Authorization'))?.id === id) {
          return solicitudInvalida('No puedes cambiar tu propio rol')
        }
        if (cuenta.rol === 'COORDINADORA' && cuenta.activo && !quedaOtraCoordinadora(id)) {
          return ultimaCoordinadora()
        }
      }

      const editada: CuentaMock = {
        ...cuenta,
        email,
        nombreCompleto: texto(cuerpo.nombreCompleto) || cuenta.nombreCompleto,
        rol,
        updatedAt: new Date().toISOString(),
      }
      cuentas = cuentas.map((c) => (c.id === id ? editada : c))
      return HttpResponse.json(editada)
    }),

    http.patch('*/usuarios/:id/desactivar', async ({ request, params }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request)
      if (rechazo) return rechazo

      const id = String(params.id)
      if (identificar(request.headers.get('Authorization'))?.id === id) {
        return solicitudInvalida('No puedes desactivar tu propia cuenta')
      }
      const cuenta = cuentas.find((c) => c.id === id)
      if (!cuenta) return noEncontrada(id)
      if (cuenta.activo && cuenta.rol === 'COORDINADORA' && !quedaOtraCoordinadora(id)) {
        return ultimaCoordinadora()
      }
      return HttpResponse.json(cambiarEstado(cuenta, false))
    }),

    http.patch('*/usuarios/:id/activar', async ({ request, params }) => {
      await demora()
      const rechazo = rechazoDeAcceso(request)
      if (rechazo) return rechazo

      const id = String(params.id)
      const cuenta = cuentas.find((c) => c.id === id)
      if (!cuenta) return noEncontrada(id)
      return HttpResponse.json(cambiarEstado(cuenta, true))
    }),
  ]
}
