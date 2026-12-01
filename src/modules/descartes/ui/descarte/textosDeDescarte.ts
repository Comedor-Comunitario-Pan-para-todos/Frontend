import type { MotivoDeDescarte } from '@/modules/descartes/domain/motivoDeDescarte.ts'

export const NOMBRE_DE_MOTIVO: Record<MotivoDeDescarte, string> = {
  VENCIMIENTO_FECHA: 'Se venció',
  DESCOMPOSICION_FISICA: 'Está dañado o descompuesto',
  FALLO_CADENA_FRIO: 'Falló la nevera o el congelador',
  CONTAMINACION_CRUZADA: 'Se contaminó con otro alimento',
  ROTURA_EMPAQUE: 'Empaque roto o abierto',
}
