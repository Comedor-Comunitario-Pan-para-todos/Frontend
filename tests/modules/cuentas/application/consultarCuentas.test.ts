import { describe, expect, it, vi } from 'vitest'
import {
  crearConsultarCuentas,
  CUENTAS_POR_PAGINA,
} from '@/modules/cuentas/application/consultarCuentas.ts'
import type {
  CuentasRepository,
  PaginaDeCuentas,
} from '@/modules/cuentas/application/ports/CuentasRepository.ts'
import { FILTRO_INICIAL, type FiltroCuentas } from '@/modules/cuentas/domain/filtroCuentas.ts'

const PAGINA: PaginaDeCuentas = {
  cuentas: [
    {
      id: 'c-1',
      email: 'ana.torres@comedor.test',
      nombreCompleto: 'Ana Torres',
      rol: 'COORDINADORA',
      activa: true,
      actualizadaEn: '2026-11-20T14:30:00.000Z',
    },
  ],
  total: 1,
  pagina: 1,
  totalPaginas: 1,
}

function crearRepositorio(): CuentasRepository {
  return {
    consultar: vi.fn().mockResolvedValue(PAGINA),
    crear: vi.fn(),
    editar: vi.fn(),
    desactivar: vi.fn(),
    activar: vi.fn(),
  }
}

function criterios(filtro: Partial<FiltroCuentas> = {}) {
  return { ...FILTRO_INICIAL, ...filtro, porPagina: CUENTAS_POR_PAGINA }
}

describe('consultarCuentas', () => {
  it('devuelve la página que entrega el repositorio', async () => {
    const repositorio = crearRepositorio()

    const pagina = await crearConsultarCuentas({ repositorio })(FILTRO_INICIAL)

    expect(pagina).toEqual(PAGINA)
  })

  it('sin filtro trae la primera página de todas las cuentas', async () => {
    const repositorio = crearRepositorio()

    await crearConsultarCuentas({ repositorio })()

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(), undefined)
  })

  it('envía el rol, el estado y la página elegidos', async () => {
    const repositorio = crearRepositorio()
    const filtro = { busqueda: '', rol: 'DONANTE', estado: 'inactivas', pagina: 3 } as const

    await crearConsultarCuentas({ repositorio })(filtro)

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(filtro), undefined)
  })

  it.each([
    ['  Ana   Torres ', 'Ana Torres'],
    ['ana.torres@comedor.test ', 'ana.torres@comedor.test'],
    ['   ', ''],
  ])('busca "%s" como "%s"', async (escrito, enviado) => {
    const repositorio = crearRepositorio()

    await crearConsultarCuentas({ repositorio })({ ...FILTRO_INICIAL, busqueda: escrito })

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios({ busqueda: enviado }), undefined)
  })

  it('entrega la señal de cancelación al repositorio', async () => {
    const repositorio = crearRepositorio()
    const { signal } = new AbortController()

    await crearConsultarCuentas({ repositorio })(FILTRO_INICIAL, signal)

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(), signal)
  })
})
