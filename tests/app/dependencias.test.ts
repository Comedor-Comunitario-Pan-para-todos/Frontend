import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { crearDependencias } from '@/app/dependencias.ts'
import { INSUMO_QUE_FALLA_UNA_VEZ, reiniciarAvisosMock } from '@/mocks/avisos.ts'
import { reiniciarBeneficiariosMock } from '@/mocks/beneficiarios.ts'
import { EQUIPOS_MOCK, reiniciarCadenaFrioMock } from '@/mocks/cadenaFrio.ts'
import {
  CUPOS_QUE_FALLAN_UNA_VEZ,
  reiniciarConvocatoriasMock,
  vaciarConvocatoriasMock,
} from '@/mocks/convocatorias.ts'
import { reiniciarBalanceMock } from '@/mocks/balanceDonaciones.ts'
import { CLAVE_MOCK, handlers } from '@/mocks/handlers.ts'
import { reiniciarDescartesMock } from '@/mocks/descartes.ts'
import { reiniciarInventarioMock } from '@/mocks/inventario.ts'
import {
  DIAS_BASICOS_QUE_FALLAN_UNA_VEZ,
  reiniciarRetencionMock,
  vaciarRetencionMock,
} from '@/mocks/retencion.ts'
import { BeneficiarioDuplicado } from '@/modules/beneficiarios/domain/BeneficiarioDuplicado.ts'
import { EquipoNoDisponible } from '@/modules/cadenaFrio/domain/EquipoNoDisponible.ts'
import { ConvocatoriaRepetida } from '@/modules/convocatorias/domain/ConvocatoriaRepetida.ts'
import { PuestoYaAsignado } from '@/modules/convocatorias/domain/PuestoYaAsignado.ts'
import { respuestaA } from '@/modules/convocatorias/domain/respuestasDelTurno.ts'
import { SinCupo } from '@/modules/convocatorias/domain/SinCupo.ts'
import { ExistenciaInsuficiente } from '@/modules/descartes/domain/ExistenciaInsuficiente.ts'
import { FILTRO_INICIAL as SIN_FILTRO_DE_DESCARTES } from '@/modules/descartes/domain/filtroDescartes.ts'
import { CodigoDeLoteEnUso } from '@/modules/inventario/domain/CodigoDeLoteEnUso.ts'
import { FILTRO_INICIAL } from '@/modules/inventario/domain/filtroInventario.ts'
import { diasParaVencer, DIAS_DE_ALERTA } from '@/modules/inventario/domain/vencimiento.ts'
import {
  periodoAnterior,
  periodoDe,
  periodoSiguiente,
} from '@/modules/reportes/domain/periodoDeGestion.ts'
import { PeriodoInvalido } from '@/modules/reportes/domain/PeriodoInvalido.ts'
import type { ReporteGestion } from '@/modules/reportes/domain/ReporteGestion.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import { servidor } from '../mocks/servidor.ts'

const USUARIO = {
  id: '6f1c2b1e-0000-4000-8000-000000000001',
  email: 'coordinadora@comedor.test',
  nombreCompleto: 'Persona de Prueba',
  rol: 'COORDINADORA',
}

const CREDENCIALES = { email: USUARIO.email, password: 'clave' }

function responderLogin() {
  servidor.use(
    http.post('*/api/auth/login', () =>
      HttpResponse.json({ accessToken: 'jwt-de-prueba', usuario: USUARIO }),
    ),
  )
}

describe('crearDependencias', () => {
  beforeEach(() => {
    localStorage.clear()
  })

  it('después del login, restaurar la sesión envía el token guardado', async () => {
    let autorizacion: string | null = null
    responderLogin()
    servidor.use(
      http.get('*/api/auth/me', ({ request }) => {
        autorizacion = request.headers.get('Authorization')
        return HttpResponse.json({ ...USUARIO, activo: true })
      }),
    )
    const { iniciarSesion, restaurarSesion } = crearDependencias({ apiBaseUrl: '/api' })

    await iniciarSesion(CREDENCIALES)

    await expect(restaurarSesion()).resolves.toEqual(USUARIO)
    expect(autorizacion).toBe('Bearer jwt-de-prueba')
  })

  it('un 401 al restaurar deja la app sin sesión', async () => {
    responderLogin()
    servidor.use(
      http.get('*/api/auth/me', () =>
        HttpResponse.json({ statusCode: 401, message: 'Unauthorized' }, { status: 401 }),
      ),
    )
    const { iniciarSesion, restaurarSesion } = crearDependencias({ apiBaseUrl: '/api' })
    await iniciarSesion(CREDENCIALES)

    await expect(restaurarSesion()).resolves.toBeNull()
    await expect(restaurarSesion()).resolves.toBeNull()
  })

  it('un 401 con el token vigente avisa a quien esté suscrito, y deja de avisar al cancelar', async () => {
    responderLogin()
    servidor.use(
      http.get('*/api/auth/me', () =>
        HttpResponse.json({ statusCode: 401, message: 'Unauthorized' }, { status: 401 }),
      ),
    )
    const { iniciarSesion, restaurarSesion, suscribirExpiracion } = crearDependencias({
      apiBaseUrl: '/api',
    })
    const oyente = vi.fn()
    const cancelar = suscribirExpiracion(oyente)
    await iniciarSesion(CREDENCIALES)

    await restaurarSesion()

    expect(oyente).toHaveBeenCalledTimes(1)

    cancelar()
    await iniciarSesion(CREDENCIALES)
    await restaurarSesion()

    expect(oyente).toHaveBeenCalledTimes(1)
  })

  it('cerrar sesión impide restaurarla sin consultar al servidor', async () => {
    responderLogin()
    const { iniciarSesion, restaurarSesion, cerrarSesion } = crearDependencias({
      apiBaseUrl: '/api',
    })
    await iniciarSesion(CREDENCIALES)

    cerrarSesion()

    await expect(restaurarSesion()).resolves.toBeNull()
  })

  describe('beneficiarios', () => {
    async function entrarComoVoluntario() {
      reiniciarBeneficiariosMock()
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email: 'voluntario@comedor.test', password: CLAVE_MOCK })
      return dependencias
    }

    it('los casos de uso comparten la sesión: buscan con el token del login', async () => {
      const { buscarBeneficiarios } = await entrarComoVoluntario()

      const pagina = await buscarBeneficiarios({ texto: '42.185.390' })

      expect(pagina.beneficiarios).toMatchObject([{ nombres: 'María Elena' }])
    })

    it('sin sesión el servidor rechaza la búsqueda', async () => {
      servidor.use(...handlers)
      const { buscarBeneficiarios } = crearDependencias({ apiBaseUrl: '/api' })

      await expect(buscarBeneficiarios()).rejects.toMatchObject({ tipo: 'no-autenticado' })
    })

    it('registra, consulta la ficha y luego avisa del duplicado', async () => {
      const { registrarBeneficiario, consultarBeneficiario, verificarDuplicado } =
        await entrarComoVoluntario()

      const ficha = await registrarBeneficiario({
        nivel: 'EXTENDIDO',
        nombres: ' Persona ',
        apellidos: 'De Prueba',
        documento: { tipo: 'CC', numero: '99.000.111' },
        fechaNacimiento: '1990-01-31',
        barrio: '',
        telefono: null,
        clasificacion: null,
      })

      expect(ficha).toMatchObject({
        nombres: 'Persona',
        documento: { tipo: 'CC', numero: '99000111' },
        barrio: null,
      })
      await expect(consultarBeneficiario(ficha.id)).resolves.toEqual(ficha)
      await expect(verificarDuplicado({ numeroDocumento: '99000111' })).resolves.toEqual({
        motivo: 'documento',
        beneficiario: ficha,
      })
    })

    it('registrar un documento repetido lanza BeneficiarioDuplicado', async () => {
      const { registrarBeneficiario } = await entrarComoVoluntario()

      await expect(
        registrarBeneficiario({
          nivel: 'EXTENDIDO',
          nombres: 'María Elena',
          apellidos: 'Restrepo',
          documento: { tipo: 'CC', numero: '42185390' },
          fechaNacimiento: '1958-03-15',
          barrio: null,
          telefono: null,
          clasificacion: null,
        }),
      ).rejects.toBeInstanceOf(BeneficiarioDuplicado)
    })
  })

  describe('retención', () => {
    async function entrarComo(email: string) {
      reiniciarRetencionMock()
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
      return dependencias
    }

    it('la Coordinadora cambia los plazos y el cambio queda en el historial', async () => {
      const { consultarRetencion, definirPlazos } = await entrarComo(CREDENCIALES.email)

      await definirPlazos({ diasBasicos: 1095, diasSensibles: 365 })

      const { politica, historial } = await consultarRetencion()
      expect(politica).toMatchObject({
        diasBasicos: 1095,
        diasSensibles: 365,
        actualizadaPor: 'Coordinación de Prueba',
      })
      expect(historial[0]).toMatchObject({
        tipo: 'CAMBIO',
        operador: 'Coordinación de Prueba',
        anterior: { diasBasicos: 730, diasSensibles: 365 },
        vigente: { diasBasicos: 1095, diasSensibles: 365 },
      })
    })

    it('define los plazos por primera vez', async () => {
      const { consultarRetencion, definirPlazos } = await entrarComo(CREDENCIALES.email)
      vaciarRetencionMock()
      await expect(consultarRetencion()).resolves.toEqual({ politica: null, historial: [] })

      await definirPlazos({ diasBasicos: 730, diasSensibles: 365 })

      const { historial } = await consultarRetencion()
      expect(historial).toMatchObject([{ tipo: 'CAMBIO', anterior: null }])
    })

    it('un fallo del servidor deja los plazos como estaban y se puede reintentar', async () => {
      const { consultarRetencion, definirPlazos } = await entrarComo(CREDENCIALES.email)
      const plazos = { diasBasicos: DIAS_BASICOS_QUE_FALLAN_UNA_VEZ, diasSensibles: 365 }

      await expect(definirPlazos(plazos)).rejects.toMatchObject({ estado: 500 })
      await expect(consultarRetencion()).resolves.toMatchObject({ politica: { diasBasicos: 730 } })

      await expect(definirPlazos(plazos)).resolves.toMatchObject(plazos)
    })

    it.each(['voluntario@comedor.test', 'presidente@comedor.test', 'donante@comedor.test'])(
      '%s no puede verla ni cambiarla',
      async (email) => {
        const { consultarRetencion, definirPlazos } = await entrarComo(email)
        const plazos = { diasBasicos: 730, diasSensibles: 365 }

        await expect(consultarRetencion()).rejects.toMatchObject({ estado: 403 })
        await expect(definirPlazos(plazos)).rejects.toMatchObject({ estado: 403 })
      },
    )
  })

  describe('convocatorias', () => {
    async function entrarComo(email: string) {
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
      return dependencias
    }

    const DATOS = {
      fecha: '2099-01-10',
      franja: 'MANANA_PREPARACION',
      horaInicio: '08:00',
      horaFin: '11:00',
      cupos: 2,
    } as const

    beforeEach(() => {
      reiniciarConvocatoriasMock()
    })

    it('lo que publica la Coordinadora lo ve y lo confirma el voluntario', async () => {
      const coordinadora = await entrarComo(CREDENCIALES.email)
      const { id } = await coordinadora.publicarConvocatoria(DATOS)
      await expect(coordinadora.publicarConvocatoria(DATOS)).rejects.toBeInstanceOf(
        ConvocatoriaRepetida,
      )

      const voluntario = await entrarComo('voluntario@comedor.test')
      await voluntario.confirmarTurno(id)

      const { convocatorias, misRespuestas } =
        await voluntario.consultarConvocatoriasDelVoluntario()
      expect(convocatorias.at(-1)).toMatchObject({ ...DATOS, id, cuposConfirmados: 1 })
      expect(respuestaA(misRespuestas, id)).toMatchObject({ estado: 'POSTULADO' })
    })

    it('al cancelar se libera el cupo y la Coordinadora ve el motivo', async () => {
      const voluntario = await entrarComo('voluntario@comedor.test')
      const { misRespuestas } = await voluntario.consultarConvocatoriasDelVoluntario()
      const [mia] = misRespuestas
      await voluntario.cancelarTurno(mia?.id ?? '', 'Me cambiaron el turno.')

      const coordinadora = await entrarComo(CREDENCIALES.email)
      const detalle = await coordinadora.consultarDetalleDeConvocatoria(mia?.idConvocatoria ?? '')

      expect(detalle.convocatoria.cuposConfirmados).toBe(1)
      expect(detalle.canceladas).toMatchObject([
        { voluntario: { id: 'mock-3' }, motivoCancelacion: 'Me cambiaron el turno.' },
      ])
    })

    it('quien canceló puede volver a confirmar', async () => {
      const voluntario = await entrarComo('voluntario@comedor.test')
      const { misRespuestas } = await voluntario.consultarConvocatoriasDelVoluntario()
      const [mia] = misRespuestas
      await voluntario.cancelarTurno(mia?.id ?? '', 'Me cambiaron el turno.')

      await voluntario.confirmarTurno(mia?.idConvocatoria ?? '')

      const despues = await voluntario.consultarConvocatoriasDelVoluntario()
      expect(despues.misRespuestas).toMatchObject([
        { id: mia?.id, estado: 'POSTULADO', motivoCancelacion: null },
      ])
    })

    it('si otra persona toma el último cupo, avisa que ya no hay', async () => {
      const voluntario = await entrarComo('voluntario@comedor.test')
      const { convocatorias } = await voluntario.consultarConvocatoriasDelVoluntario()
      const disputada = convocatorias.at(-1)

      await expect(voluntario.confirmarTurno(disputada?.id ?? '')).rejects.toBeInstanceOf(SinCupo)

      const despues = await voluntario.consultarConvocatoriasDelVoluntario()
      expect(despues.convocatorias.at(-1)).toMatchObject({ id: disputada?.id, estado: 'COMPLETA' })
    })

    describe('puestos', () => {
      async function turnoDentroDeCuatroDias(coordinadora: Awaited<ReturnType<typeof entrarComo>>) {
        const convocatorias = await coordinadora.consultarConvocatorias()
        const turno = convocatorias.find(
          (c) => c.fecha === enDias(4) && c.franja === 'MANANA_PREPARACION',
        )
        return coordinadora.consultarDetalleDeConvocatoria(turno?.id ?? '')
      }

      function enDias(dias: number) {
        return fechaDeHoy(new Date(Date.now() + dias * 86_400_000))
      }

      it('la Coordinadora asigna un puesto y no lo puede cambiar', async () => {
        const coordinadora = await entrarComo(CREDENCIALES.email)
        const { convocatoria, confirmadas } = await turnoDentroDeCuatroDias(coordinadora)
        const antes = await coordinadora.consultarPuestosDelTurno(convocatoria.id)
        const sinPuesto = confirmadas.find((c) => c.voluntario.nombreCompleto === 'Silvio Arango')

        expect(antes.map((a) => a.puesto)).toEqual([
          'CONTROL_REJA',
          'SERVIR_SALON',
          'LAVADO_MENAJE',
        ])
        await expect(
          coordinadora.asignarPuesto(sinPuesto?.id ?? '', 'LAVADO_MENAJE'),
        ).rejects.toBeInstanceOf(PuestoYaAsignado)
      })

      it('si otra persona le dio puesto primero, avisa y la lista queda al día', async () => {
        const coordinadora = await entrarComo(CREDENCIALES.email)
        const { convocatoria, confirmadas } = await turnoDentroDeCuatroDias(coordinadora)
        const marta = confirmadas.find((c) => c.voluntario.nombreCompleto === 'Marta Gómez')

        await expect(
          coordinadora.asignarPuesto(marta?.id ?? '', 'LAVADO_MENAJE'),
        ).rejects.toBeInstanceOf(PuestoYaAsignado)

        const despues = await coordinadora.consultarPuestosDelTurno(convocatoria.id)
        expect(despues).toContainEqual(
          expect.objectContaining({ idDisponibilidad: marta?.id, puesto: 'COCINA_PESAJE' }),
        )
      })

      it('un fallo del servidor no asigna y se puede reintentar', async () => {
        const coordinadora = await entrarComo(CREDENCIALES.email)
        const { convocatoria, confirmadas } = await turnoDentroDeCuatroDias(coordinadora)
        const ernesto = confirmadas.find((c) => c.voluntario.nombreCompleto === 'Ernesto Morales')

        await expect(
          coordinadora.asignarPuesto(ernesto?.id ?? '', 'SERVIR_SALON'),
        ).rejects.toMatchObject({ estado: 500 })
        await coordinadora.asignarPuesto(ernesto?.id ?? '', 'SERVIR_SALON')

        const despues = await coordinadora.consultarPuestosDelTurno(convocatoria.id)
        expect(despues).toContainEqual(
          expect.objectContaining({ idDisponibilidad: ernesto?.id, puesto: 'SERVIR_SALON' }),
        )
      })

      it('el voluntario ve su puesto en el turno de hoy que confirmó', async () => {
        const voluntario = await entrarComo('voluntario@comedor.test')
        await expect(voluntario.consultarMisTurnosDeHoy()).resolves.toEqual([])
        await expect(voluntario.consultarMisPuestos()).resolves.toMatchObject([
          { puesto: 'SERVIR_SALON' },
        ])
        const { convocatorias } = await voluntario.consultarConvocatoriasDelVoluntario()
        const deHoy = convocatorias.find(
          (c) => c.fecha === enDias(0) && c.franja === 'MANANA_PREPARACION',
        )
        await voluntario.confirmarTurno(deHoy?.id ?? '')
        await expect(voluntario.consultarMisTurnosDeHoy()).resolves.toMatchObject([
          { convocatoria: { id: deHoy?.id }, puesto: null },
        ])

        const coordinadora = await entrarComo(CREDENCIALES.email)
        const { confirmadas } = await coordinadora.consultarDetalleDeConvocatoria(deHoy?.id ?? '')
        const suya = confirmadas.find((c) => c.voluntario.id === 'mock-3')
        await coordinadora.asignarPuesto(suya?.id ?? '', 'CONTROL_REJA')

        const otraVez = await entrarComo('voluntario@comedor.test')
        await expect(otraVez.consultarMisTurnosDeHoy()).resolves.toMatchObject([
          { convocatoria: { id: deHoy?.id }, puesto: 'CONTROL_REJA' },
        ])
      })

      it('el voluntario no puede asignar puestos', async () => {
        const voluntario = await entrarComo('voluntario@comedor.test')
        const { misRespuestas } = await voluntario.consultarConvocatoriasDelVoluntario()

        await expect(
          voluntario.asignarPuesto(misRespuestas[0]?.id ?? '', 'CONTROL_REJA'),
        ).rejects.toMatchObject({ estado: 403 })
      })
    })

    it('un fallo del servidor no publica y se puede reintentar', async () => {
      const { publicarConvocatoria } = await entrarComo(CREDENCIALES.email)
      const datos = { ...DATOS, cupos: CUPOS_QUE_FALLAN_UNA_VEZ }

      await expect(publicarConvocatoria(datos)).rejects.toMatchObject({ estado: 500 })
      await expect(publicarConvocatoria(datos)).resolves.toMatchObject(datos)
    })

    it('sin convocatorias la lista llega vacía', async () => {
      const { consultarConvocatorias } = await entrarComo(CREDENCIALES.email)
      vaciarConvocatoriasMock()

      await expect(consultarConvocatorias()).resolves.toEqual([])
    })

    it('el voluntario no puede publicar', async () => {
      const { publicarConvocatoria } = await entrarComo('voluntario@comedor.test')

      await expect(publicarConvocatoria(DATOS)).rejects.toMatchObject({ estado: 403 })
    })
  })

  describe('inventario', () => {
    async function entrarComo(email: string) {
      reiniciarInventarioMock()
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
      return dependencias
    }

    const LOTE = {
      insumo: ' Fríjol  bola roja ',
      categoria: 'Granos y cereales',
      cantidad: 15,
      unidad: 'KG',
      fechaRecepcion: fechaDeHoy(),
      fechaVencimiento: '2099-01-01',
      codigo: null,
      donante: null,
      observaciones: null,
    } as const

    it('lista los lotes en orden FEFO: primero los que vencen antes', async () => {
      const { consultarInventario } = await entrarComo('voluntario@comedor.test')

      const { lotes } = await consultarInventario()

      const vencimientos = lotes.map((lote) => lote.fechaVencimiento)
      expect(vencimientos).toEqual(vencimientos.toSorted())
    })

    it('el voluntario registra un lote y aparece al buscarlo, con código asignado', async () => {
      const { consultarInventario, registrarLote } = await entrarComo('voluntario@comedor.test')

      const lote = await registrarLote(LOTE)
      const { lotes } = await consultarInventario({ ...FILTRO_INICIAL, busqueda: 'fríjol' })

      expect(lote).toMatchObject({
        insumo: 'Fríjol bola roja',
        cantidadActual: 15,
        estado: 'DISPONIBLE',
        fechaVencimiento: '2099-01-01',
      })
      expect(lote.codigo).toMatch(/^LOT-\d{4}-FRIJ-0001$/)
      expect(lotes).toEqual([lote])
    })

    it('un código de lote repetido lanza CodigoDeLoteEnUso', async () => {
      const { registrarLote } = await entrarComo('coordinadora@comedor.test')
      await registrarLote({ ...LOTE, codigo: 'LOT-PROPIO-01' })

      await expect(registrarLote({ ...LOTE, codigo: 'LOT-PROPIO-01' })).rejects.toBeInstanceOf(
        CodigoDeLoteEnUso,
      )
    })

    it('los próximos a vencer están dentro de los días de alerta y no han vencido', async () => {
      const { consultarInventario } = await entrarComo('coordinadora@comedor.test')

      const { lotes } = await consultarInventario({ ...FILTRO_INICIAL, soloProximosAVencer: true })

      expect(lotes.length).toBeGreaterThan(0)
      for (const lote of lotes) {
        const dias = diasParaVencer(lote.fechaVencimiento, fechaDeHoy())
        expect(dias).toBeGreaterThanOrEqual(0)
        expect(dias).toBeLessThanOrEqual(DIAS_DE_ALERTA)
      }
    })

    it('el Presidente de la JAC consulta el inventario pero no registra lotes', async () => {
      const { consultarInventario, registrarLote } = await entrarComo('presidente@comedor.test')

      await expect(consultarInventario()).resolves.toMatchObject({ pagina: 1 })
      await expect(registrarLote(LOTE)).rejects.toMatchObject({ estado: 403 })
    })

    it('el donante no ve el inventario', async () => {
      const { consultarInventario } = await entrarComo('donante@comedor.test')

      await expect(consultarInventario()).rejects.toMatchObject({ estado: 403 })
    })
  })

  describe('descartes', () => {
    async function entrarComo(email: string) {
      reiniciarInventarioMock()
      reiniciarDescartesMock()
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
      return dependencias
    }

    async function loteDe(
      { consultarInventario }: Awaited<ReturnType<typeof entrarComo>>,
      insumo: string,
    ) {
      const { lotes } = await consultarInventario({ ...FILTRO_INICIAL, busqueda: insumo })
      const [lote] = lotes
      if (!lote) throw new Error(`No hay lote de ${insumo}`)
      return lote
    }

    it('el voluntario descarta parte de un lote y la existencia baja', async () => {
      const dependencias = await entrarComo('voluntario@comedor.test')
      const [coordinadora] = await dependencias.consultarAutorizadores()
      const lote = await loteDe(dependencias, 'Pollo')

      const descarte = await dependencias.registrarDescarte(
        {
          idLote: lote.id,
          cantidad: 4.25,
          motivo: 'FALLO_CADENA_FRIO',
          evaluadoPor: '  Don Jairo ',
          idAutorizador: coordinadora?.id ?? '',
        },
        lote.cantidadActual,
      )

      expect(descarte).toMatchObject({
        lote: { id: lote.id, unidad: 'KG' },
        cantidad: 4.25,
        evaluadoPor: 'Don Jairo',
        autorizadoPor: coordinadora,
        registradoPor: 'Voluntario de Prueba',
      })
      expect((await loteDe(dependencias, 'Pollo')).cantidadActual).toBe(lote.cantidadActual - 4.25)
      const { descartes } = await dependencias.consultarDescartes()
      expect(descartes[0]).toEqual(descarte)
    })

    it('si otra persona ya descontó del lote, lanza ExistenciaInsuficiente', async () => {
      const dependencias = await entrarComo('coordinadora@comedor.test')
      const [coordinadora] = await dependencias.consultarAutorizadores()
      const lote = await loteDe(dependencias, 'Queso')

      const intento = dependencias.registrarDescarte(
        {
          idLote: lote.id,
          cantidad: lote.cantidadActual + 1,
          motivo: 'DESCOMPOSICION_FISICA',
          evaluadoPor: null,
          idAutorizador: coordinadora?.id ?? '',
        },
        lote.cantidadActual + 1,
      )

      await expect(intento).rejects.toBeInstanceOf(ExistenciaInsuficiente)
    })

    it('filtra el historial por motivo', async () => {
      const { consultarDescartes } = await entrarComo('coordinadora@comedor.test')

      const { descartes } = await consultarDescartes({
        ...SIN_FILTRO_DE_DESCARTES,
        motivo: 'ROTURA_EMPAQUE',
      })

      expect(descartes.length).toBeGreaterThan(0)
      expect(descartes.every((descarte) => descarte.motivo === 'ROTURA_EMPAQUE')).toBe(true)
    })

    it('el donante no ve los descartes', async () => {
      const { consultarDescartes } = await entrarComo('donante@comedor.test')

      await expect(consultarDescartes()).rejects.toMatchObject({ estado: 403 })
    })
  })

  describe('reporte de gestión', () => {
    const MES_ACTUAL = periodoDe(fechaDeHoy())

    async function entrarComo(email: string) {
      reiniciarInventarioMock()
      reiniciarDescartesMock()
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
      return dependencias
    }

    function kilosDescartados(reporte: ReporteGestion) {
      return reporte.descartesPorUnidad.find(({ unidad }) => unidad === 'KG')?.cantidad ?? 0
    }

    it.each(['coordinadora@comedor.test', 'presidente@comedor.test'])(
      '%s consulta el mes y las cifras cuadran con los días',
      async (email) => {
        const { consultarReporteGestion } = await entrarComo(email)

        const reporte = await consultarReporteGestion(MES_ACTUAL)

        expect(reporte.periodo).toBe(MES_ACTUAL)
        expect(reporte.asistenciaDiaria.length).toBeGreaterThan(0)
        expect(reporte.turnosEmitidos).toBe(
          reporte.asistenciaDiaria.reduce((total, dia) => total + dia.turnosEmitidos, 0),
        )
        expect(reporte.diasAtencion).toBe(
          reporte.asistenciaDiaria.filter((dia) => dia.turnosAtendidos > 0).length,
        )
      },
    )

    it('un descarte nuevo aparece en el reporte del mes', async () => {
      const dependencias = await entrarComo('coordinadora@comedor.test')
      const antes = await dependencias.consultarReporteGestion(MES_ACTUAL)
      const { lotes } = await dependencias.consultarInventario({
        ...FILTRO_INICIAL,
        busqueda: 'Pollo',
      })
      const [pollo] = lotes
      const [coordinadora] = await dependencias.consultarAutorizadores()
      await dependencias.registrarDescarte(
        {
          idLote: pollo?.id ?? '',
          cantidad: 2,
          motivo: 'VENCIMIENTO_FECHA',
          evaluadoPor: null,
          idAutorizador: coordinadora?.id ?? '',
        },
        pollo?.cantidadActual ?? 0,
      )

      const despues = await dependencias.consultarReporteGestion(MES_ACTUAL)

      expect(despues.descartesRegistrados).toBe(antes.descartesRegistrados + 1)
      expect(kilosDescartados(despues)).toBe(kilosDescartados(antes) + 2)
    })

    it('el voluntario no ve el reporte', async () => {
      const { consultarReporteGestion } = await entrarComo('voluntario@comedor.test')

      await expect(consultarReporteGestion(MES_ACTUAL)).rejects.toMatchObject({ estado: 403 })
    })

    it('un mes que no ha empezado no llega al servidor', async () => {
      const { consultarReporteGestion } = await entrarComo('coordinadora@comedor.test')

      await expect(consultarReporteGestion(periodoSiguiente(MES_ACTUAL))).rejects.toBeInstanceOf(
        PeriodoInvalido,
      )
    })
  })

  describe('balance de donaciones', () => {
    const MES_ACTUAL = periodoDe(fechaDeHoy())
    const MES_PASADO = periodoAnterior(MES_ACTUAL)

    async function entrarComo(email: string) {
      reiniciarInventarioMock()
      reiniciarDescartesMock()
      reiniciarBalanceMock()
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
      return dependencias
    }

    it.each(['coordinadora@comedor.test', 'presidente@comedor.test'])(
      '%s ve el balance de todo el comedor',
      async (email) => {
        const { consultarBalanceDonaciones } = await entrarComo(email)

        const balance = await consultarBalanceDonaciones(MES_ACTUAL)

        expect(balance.alcance).toBe('COMEDOR')
        expect(balance.donacionesRecibidas).toBeGreaterThan(0)
        expect(balance.porUnidad.find(({ unidad }) => unidad === 'KG')?.recibido).toBe(
          balance.kilosRecibidos,
        )
      },
    )

    it('el donante solo ve lo que entregó, sin lo usado ni lo descartado', async () => {
      const { consultarBalanceDonaciones } = await entrarComo('donante@comedor.test')

      const delMes = await consultarBalanceDonaciones(MES_ACTUAL)
      const pasado = await consultarBalanceDonaciones(MES_PASADO)

      expect(delMes).toMatchObject({ alcance: 'DONANTE', donacionesRecibidas: 0, porUnidad: [] })
      expect(pasado.donacionesRecibidas).toBeGreaterThan(0)
      expect(
        pasado.porUnidad.every(({ usado, descartado }) => usado === 0 && descartado === 0),
      ).toBe(true)
    })

    it('un descarte nuevo suma a lo descartado del mes', async () => {
      const dependencias = await entrarComo('coordinadora@comedor.test')
      const kilosDescartados = async () =>
        (await dependencias.consultarBalanceDonaciones(MES_ACTUAL)).porUnidad.find(
          ({ unidad }) => unidad === 'KG',
        )?.descartado ?? 0
      const antes = await kilosDescartados()
      const { lotes } = await dependencias.consultarInventario({
        ...FILTRO_INICIAL,
        busqueda: 'Pollo',
      })
      const [pollo] = lotes
      const [coordinadora] = await dependencias.consultarAutorizadores()
      await dependencias.registrarDescarte(
        {
          idLote: pollo?.id ?? '',
          cantidad: 2,
          motivo: 'VENCIMIENTO_FECHA',
          evaluadoPor: null,
          idAutorizador: coordinadora?.id ?? '',
        },
        pollo?.cantidadActual ?? 0,
      )

      expect(await kilosDescartados()).toBeCloseTo(antes + 2)
    })

    it('el mes de hace dos meses falla las tres primeras veces', async () => {
      const { consultarBalanceDonaciones } = await entrarComo('coordinadora@comedor.test')
      const periodo = periodoAnterior(MES_PASADO)

      for (let intento = 0; intento < 3; intento += 1) {
        await expect(consultarBalanceDonaciones(periodo)).rejects.toMatchObject({ estado: 500 })
      }
      await expect(consultarBalanceDonaciones(periodo)).resolves.toMatchObject({ periodo })
    })

    it('el voluntario no ve el balance', async () => {
      const { consultarBalanceDonaciones } = await entrarComo('voluntario@comedor.test')

      await expect(consultarBalanceDonaciones(MES_ACTUAL)).rejects.toMatchObject({ estado: 403 })
    })
  })

  describe('cadena de frío', () => {
    async function entrarComo(email: string) {
      reiniciarCadenaFrioMock()
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
      return dependencias
    }

    function reporteDe(idEquipo: string) {
      return {
        idEquipo,
        temperatura: 12.5,
        minutos: 90,
        insumosAfectados: [' Leche entera', 'leche entera'],
        accionCorrectiva: ' Se pasó todo al congelador. ',
      }
    }

    it('el voluntario reporta una falla de un equipo activo', async () => {
      const dependencias = await entrarComo('voluntario@comedor.test')
      const [equipo] = await dependencias.consultarEquipos()

      const incidente = await dependencias.reportarIncidente(reporteDe(equipo?.id ?? ''))

      expect(equipo?.activo).toBe(true)
      expect(incidente).toMatchObject({
        idEquipo: equipo?.id,
        temperatura: 12.5,
        minutos: 90,
        insumosAfectados: ['Leche entera'],
        accionCorrectiva: 'Se pasó todo al congelador.',
      })
    })

    it('un equipo inactivo lanza EquipoNoDisponible', async () => {
      const dependencias = await entrarComo('voluntario@comedor.test')
      const inactivo = (await dependencias.consultarEquipos()).find(({ activo }) => !activo)

      await expect(
        dependencias.reportarIncidente(reporteDe(inactivo?.id ?? '')),
      ).rejects.toBeInstanceOf(EquipoNoDisponible)
    })

    it('la coordinadora también reporta', async () => {
      const dependencias = await entrarComo('coordinadora@comedor.test')
      const [equipo] = await dependencias.consultarEquipos()

      await expect(
        dependencias.reportarIncidente(reporteDe(equipo?.id ?? '')),
      ).resolves.toMatchObject({ idEquipo: equipo?.id })
    })

    it.each(['presidente@comedor.test', 'donante@comedor.test'])(
      '%s no ve los equipos ni reporta',
      async (email) => {
        const { consultarEquipos, reportarIncidente } = await entrarComo(email)

        await expect(consultarEquipos()).rejects.toMatchObject({ estado: 403 })
        await expect(reportarIncidente(reporteDe(EQUIPOS_MOCK[0]?.id ?? ''))).rejects.toMatchObject(
          { estado: 403 },
        )
      },
    )
  })

  describe('avisos de vencimiento', () => {
    async function entrarComo(email: string) {
      reiniciarInventarioMock()
      reiniciarAvisosMock()
      servidor.use(...handlers)
      const dependencias = crearDependencias({ apiBaseUrl: '/api' })
      await dependencias.iniciarSesion({ email, password: CLAVE_MOCK })
      return dependencias
    }

    function enDias(dias: number): string {
      const fecha = new Date(`${fechaDeHoy()}T12:00:00Z`)
      fecha.setUTCDate(fecha.getUTCDate() + dias)
      return fecha.toISOString().slice(0, 10)
    }

    it('la coordinadora ve los lotes vencidos aparte de los que vencen en 7 días', async () => {
      const { consultarAvisosPendientes } = await entrarComo('coordinadora@comedor.test')

      const { vencidos, porVencer } = await consultarAvisosPendientes()

      expect(vencidos).toEqual([
        expect.objectContaining({ insumo: 'Leche entera', bloqueado: true }),
      ])
      expect(porVencer.map((lote) => lote.insumo)).toEqual([
        'Pollo en presas',
        'Tomate chonto',
        'Pan tajado',
      ])
    })

    it('al marcar un lote como leído se marcan sus dos avisos y deja de salir', async () => {
      const { consultarAvisosPendientes, marcarLoteLeido } = await entrarComo(
        'coordinadora@comedor.test',
      )
      const [leche] = (await consultarAvisosPendientes()).vencidos

      await marcarLoteLeido(leche!)

      expect(leche?.idsDeAvisos).toHaveLength(2)
      expect((await consultarAvisosPendientes()).vencidos).toEqual([])
    })

    it(`marcar ${INSUMO_QUE_FALLA_UNA_VEZ} falla una vez y a la segunda funciona`, async () => {
      const { consultarAvisosPendientes, marcarLoteLeido } = await entrarComo(
        'coordinadora@comedor.test',
      )
      const pan = (await consultarAvisosPendientes()).porVencer.find(
        (lote) => lote.insumo === INSUMO_QUE_FALLA_UNA_VEZ,
      )

      await expect(marcarLoteLeido(pan!)).rejects.toMatchObject({ estado: 500 })
      await marcarLoteLeido(pan!)

      const { porVencer } = await consultarAvisosPendientes()
      expect(porVencer.map((lote) => lote.insumo)).not.toContain(INSUMO_QUE_FALLA_UNA_VEZ)
    })

    it('un lote recién registrado que vence pronto aparece en los avisos', async () => {
      const { consultarAvisosPendientes, registrarLote } = await entrarComo(
        'coordinadora@comedor.test',
      )

      await registrarLote({
        insumo: 'Yogur de fresa',
        categoria: 'Lácteos',
        cantidad: 6,
        unidad: 'L',
        fechaRecepcion: fechaDeHoy(),
        fechaVencimiento: enDias(2),
        codigo: null,
        donante: null,
        observaciones: null,
      })

      const { porVencer } = await consultarAvisosPendientes()
      expect(porVencer.map((lote) => lote.insumo)).toContain('Yogur de fresa')
    })

    it.each(['voluntario@comedor.test', 'presidente@comedor.test', 'donante@comedor.test'])(
      '%s no ve los avisos',
      async (email) => {
        const { consultarAvisosPendientes, marcarLoteLeido } = await entrarComo(email)

        await expect(consultarAvisosPendientes()).rejects.toMatchObject({ estado: 403 })
        await expect(marcarLoteLeido({ idsDeAvisos: ['x'] })).rejects.toMatchObject({
          estado: 403,
        })
      },
    )
  })
})
