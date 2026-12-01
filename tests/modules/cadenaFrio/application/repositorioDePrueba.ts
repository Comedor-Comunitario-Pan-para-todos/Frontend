import { vi } from 'vitest'
import type { CadenaFrioRepository } from '@/modules/cadenaFrio/application/ports/CadenaFrioRepository.ts'

export function repositorioDePrueba(
  cambios: Partial<CadenaFrioRepository> = {},
): CadenaFrioRepository {
  return {
    listarEquipos: vi.fn(),
    registrar: vi.fn(),
    ...cambios,
  }
}
