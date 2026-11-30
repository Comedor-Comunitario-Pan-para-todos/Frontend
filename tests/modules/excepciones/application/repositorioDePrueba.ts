import { vi } from 'vitest'
import type { ExcepcionesRepository } from '@/modules/excepciones/application/ports/ExcepcionesRepository.ts'

export function repositorioDePrueba(
  cambios: Partial<ExcepcionesRepository> = {},
): ExcepcionesRepository {
  return {
    consultarDeHoy: vi.fn(),
    consultarAutorizadores: vi.fn(),
    registrar: vi.fn(),
    ...cambios,
  }
}
