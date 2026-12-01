import { vi } from 'vitest'
import type { DescartesRepository } from '@/modules/descartes/application/ports/DescartesRepository.ts'

export function repositorioDePrueba(
  cambios: Partial<DescartesRepository> = {},
): DescartesRepository {
  return {
    consultar: vi.fn(),
    registrar: vi.fn(),
    ...cambios,
  }
}
