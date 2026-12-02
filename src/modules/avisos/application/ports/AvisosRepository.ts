import type { AvisoDeVencimiento } from '@/modules/avisos/domain/AvisoDeVencimiento.ts'

export interface AvisosRepository {
  /** Todos los avisos que nadie ha marcado como leídos, en el orden en que los mande el servidor. */
  consultarSinLeer(signal?: AbortSignal): Promise<AvisoDeVencimiento[]>
  /** Marca el aviso como leído. Si ya no existe, no hay nada que marcar y no es un error. */
  marcarLeido(id: string): Promise<void>
}
