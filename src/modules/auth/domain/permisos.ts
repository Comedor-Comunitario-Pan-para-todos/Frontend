import { ROLES, type Rol, type Usuario } from './Usuario.ts'

export type Permiso =
  | 'inicio.ver'
  | 'turnos.ver'
  | 'beneficiarios.ver'
  | 'beneficiarios.registrar'
  /** Ver completos el documento y el teléfono de un beneficiario (RNF-07). */
  | 'beneficiarios.verDatosSensibles'
  /** Cambiar documento, teléfono y clasificación de quien ya tiene registro extendido. */
  | 'beneficiarios.actualizarDatosSensibles'
  /** Aprobar o revocar al tutor de un menor y autorizar el uso de su imagen (RF-21). */
  | 'beneficiarios.gestionarTutor'
  | 'inventario.ver'
  /** Registrar los lotes que llegan a bodega (RF-08). */
  | 'inventario.registrar'
  /** Dar de baja alimentos no aptos de un lote (RF-05). */
  | 'inventario.descartar'
  /** Reportar que una nevera o un congelador falló (RF-10, CU-08). */
  | 'inventario.reportarFrio'
  /** Ver los avisos de lotes vencidos o por vencer y marcarlos como leídos (RF-09, HU-10). */
  | 'inventario.verAvisos'
  | 'aportes.ver'
  | 'reportes.ver'
  /** Ver el informe mensual de gestión para la Junta (RF-16). */
  | 'reportes.verGestion'
  /** Ver lo recibido, lo usado y lo descartado del mes: el Donante solo lo suyo (RF-17, HU-21). */
  | 'reportes.verBalance'
  /** Leer la guía de inducción y marcar los temas leídos (RF-15). */
  | 'induccion.ver'
  /** Descargar el padrón de beneficiarios para la Alcaldía: lo entrega el Presidente de la JAC (RF-18, HU-22). */
  | 'reportes.exportarPadron'
  /** Definir cuánto tiempo se guardan los datos personales (RF-22, HU-23). */
  | 'retencion.gestionar'
  /** Crear, editar, desactivar y reactivar cuentas de usuario (RF-25). */
  | 'cuentas.gestionar'
  /** Entrar a las convocatorias de voluntarios (RF-13). */
  | 'convocatorias.ver'
  /** Publicar convocatorias y ver quién confirmó cada turno (RF-13, HU-14). */
  | 'convocatorias.publicar'
  /** Ver las convocatorias, confirmar los turnos y cancelar los propios (RF-13, HU-15). */
  | 'convocatorias.responder'

const MATRIZ: Record<Permiso, readonly Rol[]> = {
  'inicio.ver': ROLES,
  'turnos.ver': ['COORDINADORA', 'VOLUNTARIO'],
  'beneficiarios.ver': ['COORDINADORA', 'VOLUNTARIO'],
  'beneficiarios.registrar': ['COORDINADORA', 'VOLUNTARIO'],
  'beneficiarios.verDatosSensibles': ['COORDINADORA'],
  'beneficiarios.actualizarDatosSensibles': ['COORDINADORA'],
  'beneficiarios.gestionarTutor': ['COORDINADORA'],
  'inventario.ver': ['COORDINADORA', 'VOLUNTARIO'],
  'inventario.registrar': ['COORDINADORA', 'VOLUNTARIO'],
  'inventario.descartar': ['COORDINADORA', 'VOLUNTARIO'],
  'inventario.reportarFrio': ['COORDINADORA', 'VOLUNTARIO'],
  // HU-10 también nombra al cocinero, pero el backend solo deja consultar a la Coordinadora.
  'inventario.verAvisos': ['COORDINADORA'],
  'aportes.ver': ['DONANTE'],
  'reportes.ver': ['COORDINADORA', 'PRESIDENTE_JAC', 'DONANTE'],
  'induccion.ver': ['COORDINADORA', 'VOLUNTARIO'],
  'reportes.exportarPadron': ['PRESIDENTE_JAC'],
  'reportes.verGestion': ['COORDINADORA', 'PRESIDENTE_JAC'],
  'reportes.verBalance': ['COORDINADORA', 'PRESIDENTE_JAC', 'DONANTE'],
  'retencion.gestionar': ['COORDINADORA'],
  'cuentas.gestionar': ['COORDINADORA'],
  'convocatorias.ver': ['COORDINADORA', 'VOLUNTARIO'],
  'convocatorias.publicar': ['COORDINADORA'],
  'convocatorias.responder': ['VOLUNTARIO'],
}

export function tienePermiso(usuario: Usuario | null, permiso: Permiso): boolean {
  return usuario !== null && MATRIZ[permiso].includes(usuario.rol)
}
