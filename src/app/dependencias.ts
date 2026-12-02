import { crearCerrarSesion, type CerrarSesion } from '@/modules/auth/application/cerrarSesion.ts'
import { crearIniciarSesion, type IniciarSesion } from '@/modules/auth/application/iniciarSesion.ts'
import {
  crearRestaurarSesion,
  type RestaurarSesion,
} from '@/modules/auth/application/restaurarSesion.ts'
import { SesionLocalStorage } from '@/modules/auth/infrastructure/dispositivo/SesionLocalStorage.ts'
import { AuthHttpRepository } from '@/modules/auth/infrastructure/http/AuthHttpRepository.ts'
import {
  crearConsultarAvisosPendientes,
  type ConsultarAvisosPendientes,
} from '@/modules/avisos/application/consultarAvisosPendientes.ts'
import {
  crearMarcarLoteLeido,
  type MarcarLoteLeido,
} from '@/modules/avisos/application/marcarLoteLeido.ts'
import { AvisosHttpRepository } from '@/modules/avisos/infrastructure/http/AvisosHttpRepository.ts'
import {
  crearAutorizarUsoDeImagen,
  type AutorizarUsoDeImagen,
} from '@/modules/beneficiarios/application/autorizarUsoDeImagen.ts'
import {
  crearBuscarBeneficiarios,
  type BuscarBeneficiarios,
} from '@/modules/beneficiarios/application/buscarBeneficiarios.ts'
import {
  crearCompletarDatosExtendidos,
  type CompletarDatosExtendidos,
} from '@/modules/beneficiarios/application/completarDatosExtendidos.ts'
import {
  crearConsultarBarrios,
  type ConsultarBarrios,
} from '@/modules/beneficiarios/application/consultarBarrios.ts'
import {
  crearConsultarBeneficiario,
  type ConsultarBeneficiario,
} from '@/modules/beneficiarios/application/consultarBeneficiario.ts'
import {
  crearActualizarDatos,
  type ActualizarDatos,
} from '@/modules/beneficiarios/application/actualizarDatos.ts'
import {
  crearConsultarHistorialDeImagen,
  type ConsultarHistorialDeImagen,
} from '@/modules/beneficiarios/application/consultarHistorialDeImagen.ts'
import {
  crearRegistrarConsentimiento,
  type RegistrarConsentimiento,
} from '@/modules/beneficiarios/application/registrarConsentimiento.ts'
import {
  crearRegistrarBeneficiario,
  type RegistrarBeneficiario,
} from '@/modules/beneficiarios/application/registrarBeneficiario.ts'
import {
  crearPrepararSoporte,
  type PrepararSoporte,
} from '@/modules/beneficiarios/application/prepararSoporte.ts'
import {
  crearRegistrarAutorizacionTutor,
  type RegistrarAutorizacionTutor,
} from '@/modules/beneficiarios/application/registrarAutorizacionTutor.ts'
import {
  crearRetirarUsoDeImagen,
  type RetirarUsoDeImagen,
} from '@/modules/beneficiarios/application/retirarUsoDeImagen.ts'
import {
  crearRevocarAutorizacionTutor,
  type RevocarAutorizacionTutor,
} from '@/modules/beneficiarios/application/revocarAutorizacionTutor.ts'
import {
  crearVerificarDuplicado,
  type VerificarDuplicado,
} from '@/modules/beneficiarios/application/verificarDuplicado.ts'
import {
  crearConsultarEquipos,
  type ConsultarEquipos,
} from '@/modules/cadenaFrio/application/consultarEquipos.ts'
import {
  crearReportarIncidente,
  type ReportarIncidente,
} from '@/modules/cadenaFrio/application/reportarIncidente.ts'
import { CadenaFrioHttpRepository } from '@/modules/cadenaFrio/infrastructure/http/CadenaFrioHttpRepository.ts'
import { FotoNavegador } from '@/modules/beneficiarios/infrastructure/dispositivo/FotoNavegador.ts'
import { AutorizacionTutorHttpRepository } from '@/modules/beneficiarios/infrastructure/http/AutorizacionTutorHttpRepository.ts'
import { BeneficiarioHttpRepository } from '@/modules/beneficiarios/infrastructure/http/BeneficiarioHttpRepository.ts'
import { ConsentimientoHttpRepository } from '@/modules/beneficiarios/infrastructure/http/ConsentimientoHttpRepository.ts'
import {
  crearAsignarPuesto,
  type AsignarPuesto,
} from '@/modules/convocatorias/application/asignarPuesto.ts'
import {
  crearCancelarTurno,
  type CancelarTurno,
} from '@/modules/convocatorias/application/cancelarTurno.ts'
import {
  crearConfirmarTurno,
  type ConfirmarTurno,
} from '@/modules/convocatorias/application/confirmarTurno.ts'
import {
  crearConsultarConvocatorias,
  type ConsultarConvocatorias,
} from '@/modules/convocatorias/application/consultarConvocatorias.ts'
import {
  crearConsultarConvocatoriasDelVoluntario,
  type ConsultarConvocatoriasDelVoluntario,
} from '@/modules/convocatorias/application/consultarConvocatoriasDelVoluntario.ts'
import {
  crearConsultarDetalle,
  type ConsultarDetalle,
} from '@/modules/convocatorias/application/consultarDetalle.ts'
import {
  crearConsultarMisPuestos,
  type ConsultarMisPuestos,
} from '@/modules/convocatorias/application/consultarMisPuestos.ts'
import {
  crearConsultarMisTurnosDeHoy,
  type ConsultarMisTurnosDeHoy,
} from '@/modules/convocatorias/application/consultarMisTurnosDeHoy.ts'
import {
  crearConsultarPuestosDelTurno,
  type ConsultarPuestosDelTurno,
} from '@/modules/convocatorias/application/consultarPuestosDelTurno.ts'
import {
  crearPublicarConvocatoria,
  type PublicarConvocatoria,
} from '@/modules/convocatorias/application/publicarConvocatoria.ts'
import { ConvocatoriasHttpRepository } from '@/modules/convocatorias/infrastructure/http/ConvocatoriasHttpRepository.ts'
import {
  crearConsultarDescartes,
  type ConsultarDescartes,
} from '@/modules/descartes/application/consultarDescartes.ts'
import {
  crearRegistrarDescarte,
  type RegistrarDescarte,
} from '@/modules/descartes/application/registrarDescarte.ts'
import { DescartesHttpRepository } from '@/modules/descartes/infrastructure/http/DescartesHttpRepository.ts'
import {
  crearConsultarAutorizadores,
  type ConsultarAutorizadores,
} from '@/modules/excepciones/application/consultarAutorizadores.ts'
import {
  crearConsultarExcepcionesDeHoy,
  type ConsultarExcepcionesDeHoy,
} from '@/modules/excepciones/application/consultarExcepcionesDeHoy.ts'
import {
  crearRegistrarExcepcion,
  type RegistrarExcepcion,
} from '@/modules/excepciones/application/registrarExcepcion.ts'
import { ExcepcionesHttpRepository } from '@/modules/excepciones/infrastructure/http/ExcepcionesHttpRepository.ts'
import {
  crearConsultarGuiaInduccion,
  type ConsultarGuiaInduccion,
} from '@/modules/induccion/application/consultarGuiaInduccion.ts'
import {
  crearRegistrarLecturaModulo,
  type RegistrarLecturaModulo,
} from '@/modules/induccion/application/registrarLecturaModulo.ts'
import { InduccionHttpRepository } from '@/modules/induccion/infrastructure/http/InduccionHttpRepository.ts'
import { fechaDeHoy } from '@/shared/domain/fechaDeHoy.ts'
import {
  crearConsultarResumenExportacion,
  type ConsultarResumenExportacion,
} from '@/modules/reportes/application/consultarResumenExportacion.ts'
import {
  crearExportarPadron,
  type ExportarPadron,
} from '@/modules/reportes/application/exportarPadron.ts'
import {
  crearConsultarReporteGestion,
  type ConsultarReporteGestion,
} from '@/modules/reportes/application/consultarReporteGestion.ts'
import {
  crearConsultarBalanceDonaciones,
  type ConsultarBalanceDonaciones,
} from '@/modules/reportes/application/consultarBalanceDonaciones.ts'
import { DescargaNavegador } from '@/modules/reportes/infrastructure/dispositivo/DescargaNavegador.ts'
import { BalanceDonacionesHttpRepository } from '@/modules/reportes/infrastructure/http/BalanceDonacionesHttpRepository.ts'
import { ExportacionHttpRepository } from '@/modules/reportes/infrastructure/http/ExportacionHttpRepository.ts'
import { ReporteGestionHttpRepository } from '@/modules/reportes/infrastructure/http/ReporteGestionHttpRepository.ts'
import {
  crearConsultarRetencion,
  type ConsultarRetencion,
} from '@/modules/retencion/application/consultarRetencion.ts'
import {
  crearDefinirPlazos,
  type DefinirPlazos,
} from '@/modules/retencion/application/definirPlazos.ts'
import { RetencionHttpRepository } from '@/modules/retencion/infrastructure/http/RetencionHttpRepository.ts'
import {
  crearConsultarCuentas,
  type ConsultarCuentas,
} from '@/modules/cuentas/application/consultarCuentas.ts'
import {
  crearCambiarEstadoCuenta,
  type CambiarEstadoCuenta,
} from '@/modules/cuentas/application/cambiarEstadoCuenta.ts'
import { crearCrearCuenta, type CrearCuenta } from '@/modules/cuentas/application/crearCuenta.ts'
import { crearEditarCuenta, type EditarCuenta } from '@/modules/cuentas/application/editarCuenta.ts'
import { CuentasHttpRepository } from '@/modules/cuentas/infrastructure/http/CuentasHttpRepository.ts'
import {
  crearConsultarInventario,
  type ConsultarInventario,
} from '@/modules/inventario/application/consultarInventario.ts'
import {
  crearRegistrarLote,
  type RegistrarLote,
} from '@/modules/inventario/application/registrarLote.ts'
import { InventarioHttpRepository } from '@/modules/inventario/infrastructure/http/InventarioHttpRepository.ts'
import {
  crearConsultarTurnosDeHoy,
  type ConsultarTurnosDeHoy,
} from '@/modules/turnos/application/consultarTurnosDeHoy.ts'
import {
  crearEntregarTurno,
  type EntregarTurno,
} from '@/modules/turnos/application/entregarTurno.ts'
import { TurnosHttpRepository } from '@/modules/turnos/infrastructure/http/TurnosHttpRepository.ts'
import { AxiosHttpClient } from '@/shared/infrastructure/http/AxiosHttpClient.ts'
import type { Entorno } from './entorno.ts'

export interface Dependencias {
  readonly iniciarSesion: IniciarSesion
  readonly restaurarSesion: RestaurarSesion
  readonly cerrarSesion: CerrarSesion
  readonly suscribirExpiracion: (oyente: () => void) => () => void
  readonly suscribirCambioDeToken: (oyente: (token: string | null) => void) => () => void
  readonly registrarBeneficiario: RegistrarBeneficiario
  readonly completarDatosExtendidos: CompletarDatosExtendidos
  readonly actualizarDatos: ActualizarDatos
  readonly buscarBeneficiarios: BuscarBeneficiarios
  readonly consultarBeneficiario: ConsultarBeneficiario
  readonly consultarBarrios: ConsultarBarrios
  readonly verificarDuplicado: VerificarDuplicado
  readonly registrarConsentimiento: RegistrarConsentimiento
  readonly consultarGuiaInduccion: ConsultarGuiaInduccion
  readonly registrarLecturaModulo: RegistrarLecturaModulo
  readonly consultarResumenExportacion: ConsultarResumenExportacion
  readonly exportarPadron: ExportarPadron
  readonly autorizarUsoDeImagen: AutorizarUsoDeImagen
  readonly retirarUsoDeImagen: RetirarUsoDeImagen
  readonly consultarHistorialDeImagen: ConsultarHistorialDeImagen
  readonly registrarAutorizacionTutor: RegistrarAutorizacionTutor
  readonly revocarAutorizacionTutor: RevocarAutorizacionTutor
  readonly prepararSoporte: PrepararSoporte
  readonly consultarTurnosDeHoy: ConsultarTurnosDeHoy
  readonly entregarTurno: EntregarTurno
  readonly consultarExcepcionesDeHoy: ConsultarExcepcionesDeHoy
  readonly consultarAutorizadores: ConsultarAutorizadores
  readonly registrarExcepcion: RegistrarExcepcion
  readonly consultarRetencion: ConsultarRetencion
  readonly definirPlazos: DefinirPlazos
  readonly consultarCuentas: ConsultarCuentas
  readonly crearCuenta: CrearCuenta
  readonly editarCuenta: EditarCuenta
  readonly cambiarEstadoCuenta: CambiarEstadoCuenta
  readonly consultarInventario: ConsultarInventario
  readonly registrarLote: RegistrarLote
  readonly consultarAvisosPendientes: ConsultarAvisosPendientes
  readonly marcarLoteLeido: MarcarLoteLeido
  readonly consultarDescartes: ConsultarDescartes
  readonly registrarDescarte: RegistrarDescarte
  readonly consultarReporteGestion: ConsultarReporteGestion
  readonly consultarBalanceDonaciones: ConsultarBalanceDonaciones
  readonly consultarConvocatorias: ConsultarConvocatorias
  readonly consultarConvocatoriasDelVoluntario: ConsultarConvocatoriasDelVoluntario
  readonly consultarDetalleDeConvocatoria: ConsultarDetalle
  readonly publicarConvocatoria: PublicarConvocatoria
  readonly confirmarTurno: ConfirmarTurno
  readonly cancelarTurno: CancelarTurno
  readonly consultarPuestosDelTurno: ConsultarPuestosDelTurno
  readonly asignarPuesto: AsignarPuesto
  readonly consultarMisPuestos: ConsultarMisPuestos
  readonly consultarMisTurnosDeHoy: ConsultarMisTurnosDeHoy
  readonly consultarEquipos: ConsultarEquipos
  readonly reportarIncidente: ReportarIncidente
}

export function crearDependencias({ apiBaseUrl }: Pick<Entorno, 'apiBaseUrl'>): Dependencias {
  const almacen = new SesionLocalStorage()
  const oyentesExpiracion = new Set<() => void>()
  const http = new AxiosHttpClient({
    baseUrl: apiBaseUrl,
    sesion: {
      obtenerToken: () => almacen.obtenerToken(),
      alExpirarSesion: () => {
        almacen.borrarToken()
        oyentesExpiracion.forEach((oyente) => oyente())
      },
    },
  })
  const repositorio = new AuthHttpRepository(http)
  const beneficiarios = new BeneficiarioHttpRepository(http)
  const consentimientos = new ConsentimientoHttpRepository(http)
  const autorizacionesTutor = new AutorizacionTutorHttpRepository(http)
  const induccion = new InduccionHttpRepository(http)
  const exportaciones = new ExportacionHttpRepository(http)
  const turnos = new TurnosHttpRepository(http)
  const excepciones = new ExcepcionesHttpRepository(http)
  const retencion = new RetencionHttpRepository(http)
  const cuentas = new CuentasHttpRepository(http)
  const inventario = new InventarioHttpRepository(http)
  const avisos = new AvisosHttpRepository(http)
  const descartes = new DescartesHttpRepository(http)
  const reporteGestion = new ReporteGestionHttpRepository(http)
  const balanceDonaciones = new BalanceDonacionesHttpRepository(http)
  const convocatorias = new ConvocatoriasHttpRepository(http)
  const cadenaFrio = new CadenaFrioHttpRepository(http)
  const hoy = () => fechaDeHoy()

  return {
    iniciarSesion: crearIniciarSesion({ repositorio, almacen }),
    restaurarSesion: crearRestaurarSesion({ repositorio, almacen }),
    cerrarSesion: crearCerrarSesion({ almacen }),
    suscribirExpiracion: (oyente) => {
      oyentesExpiracion.add(oyente)
      return () => {
        oyentesExpiracion.delete(oyente)
      }
    },
    suscribirCambioDeToken: (oyente) => almacen.suscribirCambiosExternos(oyente),
    registrarBeneficiario: crearRegistrarBeneficiario({ repositorio: beneficiarios }),
    completarDatosExtendidos: crearCompletarDatosExtendidos({ repositorio: beneficiarios }),
    actualizarDatos: crearActualizarDatos({ repositorio: beneficiarios }),
    buscarBeneficiarios: crearBuscarBeneficiarios({ repositorio: beneficiarios }),
    consultarBeneficiario: crearConsultarBeneficiario({ repositorio: beneficiarios }),
    consultarBarrios: crearConsultarBarrios({ repositorio: beneficiarios }),
    verificarDuplicado: crearVerificarDuplicado({ repositorio: beneficiarios }),
    registrarConsentimiento: crearRegistrarConsentimiento({ repositorio: consentimientos }),
    consultarGuiaInduccion: crearConsultarGuiaInduccion({ repositorio: induccion }),
    registrarLecturaModulo: crearRegistrarLecturaModulo({ repositorio: induccion }),
    consultarResumenExportacion: crearConsultarResumenExportacion({
      repositorio: exportaciones,
      hoy,
    }),
    exportarPadron: crearExportarPadron({
      repositorio: exportaciones,
      descarga: new DescargaNavegador(),
      hoy,
    }),
    autorizarUsoDeImagen: crearAutorizarUsoDeImagen({ repositorio: consentimientos }),
    retirarUsoDeImagen: crearRetirarUsoDeImagen({ repositorio: consentimientos }),
    consultarHistorialDeImagen: crearConsultarHistorialDeImagen({ repositorio: consentimientos }),
    registrarAutorizacionTutor: crearRegistrarAutorizacionTutor({
      repositorio: autorizacionesTutor,
    }),
    revocarAutorizacionTutor: crearRevocarAutorizacionTutor({ repositorio: autorizacionesTutor }),
    prepararSoporte: crearPrepararSoporte({ foto: new FotoNavegador() }),
    consultarTurnosDeHoy: crearConsultarTurnosDeHoy({ repositorio: turnos }),
    entregarTurno: crearEntregarTurno({ repositorio: turnos }),
    consultarExcepcionesDeHoy: crearConsultarExcepcionesDeHoy({ repositorio: excepciones }),
    consultarAutorizadores: crearConsultarAutorizadores({ repositorio: excepciones }),
    registrarExcepcion: crearRegistrarExcepcion({ repositorio: excepciones }),
    consultarRetencion: crearConsultarRetencion({ repositorio: retencion }),
    definirPlazos: crearDefinirPlazos({ repositorio: retencion }),
    consultarCuentas: crearConsultarCuentas({ repositorio: cuentas }),
    crearCuenta: crearCrearCuenta({ repositorio: cuentas }),
    editarCuenta: crearEditarCuenta({ repositorio: cuentas }),
    cambiarEstadoCuenta: crearCambiarEstadoCuenta({ repositorio: cuentas }),
    consultarInventario: crearConsultarInventario({ repositorio: inventario }),
    registrarLote: crearRegistrarLote({ repositorio: inventario, hoy }),
    consultarAvisosPendientes: crearConsultarAvisosPendientes({ repositorio: avisos, hoy }),
    marcarLoteLeido: crearMarcarLoteLeido({ repositorio: avisos }),
    consultarDescartes: crearConsultarDescartes({ repositorio: descartes }),
    registrarDescarte: crearRegistrarDescarte({ repositorio: descartes }),
    consultarReporteGestion: crearConsultarReporteGestion({ repositorio: reporteGestion, hoy }),
    consultarBalanceDonaciones: crearConsultarBalanceDonaciones({
      repositorio: balanceDonaciones,
      hoy,
    }),
    consultarConvocatorias: crearConsultarConvocatorias({ repositorio: convocatorias, hoy }),
    consultarConvocatoriasDelVoluntario: crearConsultarConvocatoriasDelVoluntario({
      repositorio: convocatorias,
      hoy,
    }),
    consultarDetalleDeConvocatoria: crearConsultarDetalle({ repositorio: convocatorias }),
    publicarConvocatoria: crearPublicarConvocatoria({ repositorio: convocatorias, hoy }),
    confirmarTurno: crearConfirmarTurno({ repositorio: convocatorias }),
    cancelarTurno: crearCancelarTurno({ repositorio: convocatorias }),
    consultarPuestosDelTurno: crearConsultarPuestosDelTurno({ repositorio: convocatorias }),
    asignarPuesto: crearAsignarPuesto({ repositorio: convocatorias }),
    consultarMisPuestos: crearConsultarMisPuestos({ repositorio: convocatorias }),
    consultarMisTurnosDeHoy: crearConsultarMisTurnosDeHoy({ repositorio: convocatorias, hoy }),
    consultarEquipos: crearConsultarEquipos({ repositorio: cadenaFrio }),
    reportarIncidente: crearReportarIncidente({ repositorio: cadenaFrio }),
  }
}
