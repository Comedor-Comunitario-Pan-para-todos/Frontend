import { vi } from 'vitest'
import type { AvisosRepository } from '@/modules/avisos/application/ports/AvisosRepository.ts'

export function repositorioDePrueba(cambios: Partial<AvisosRepository> = {}): AvisosRepository {
  return {
    consultarSinLeer: vi.fn(),
    marcarLeido: vi.fn(),
    ...cambios,
  }
}
