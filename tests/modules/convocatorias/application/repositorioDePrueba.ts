import { vi } from 'vitest'
import type { ConvocatoriasRepository } from '@/modules/convocatorias/application/ports/ConvocatoriasRepository.ts'

export function repositorioDePrueba(
  cambios: Partial<ConvocatoriasRepository> = {},
): ConvocatoriasRepository {
  return {
    consultarDesde: vi.fn(),
    consultar: vi.fn(),
    publicar: vi.fn(),
    consultarRespuestas: vi.fn(),
    consultarMisRespuestas: vi.fn(),
    confirmar: vi.fn(),
    cancelar: vi.fn(),
    consultarPuestos: vi.fn(),
    consultarMisPuestos: vi.fn(),
    asignarPuesto: vi.fn(),
    ...cambios,
  }
}
