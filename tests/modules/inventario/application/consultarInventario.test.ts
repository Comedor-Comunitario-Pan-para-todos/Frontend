import { describe, expect, it, vi } from 'vitest'
import {
  crearConsultarInventario,
  LOTES_POR_PAGINA,
} from '@/modules/inventario/application/consultarInventario.ts'
import type { InventarioRepository } from '@/modules/inventario/application/ports/InventarioRepository.ts'
import {
  FILTRO_INICIAL,
  type FiltroInventario,
} from '@/modules/inventario/domain/filtroInventario.ts'
import { PAGINA_DE_LOTES } from '../datosDePrueba.ts'

function crearRepositorio(): InventarioRepository {
  return { consultar: vi.fn().mockResolvedValue(PAGINA_DE_LOTES), registrar: vi.fn() }
}

function criterios(filtro: Partial<FiltroInventario> = {}) {
  return { ...FILTRO_INICIAL, ...filtro, porPagina: LOTES_POR_PAGINA }
}

describe('consultarInventario', () => {
  it('devuelve la página que entrega el repositorio', async () => {
    const repositorio = crearRepositorio()

    await expect(crearConsultarInventario({ repositorio })()).resolves.toBe(PAGINA_DE_LOTES)
  })

  it('sin filtro trae la primera página de todos los lotes', async () => {
    const repositorio = crearRepositorio()

    await crearConsultarInventario({ repositorio })()

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(), undefined)
  })

  it('envía el estado, los próximos a vencer y la página elegidos', async () => {
    const repositorio = crearRepositorio()
    const filtro = {
      busqueda: '',
      estado: 'VENCIDO',
      soloProximosAVencer: true,
      pagina: 2,
    } as const

    await crearConsultarInventario({ repositorio })(filtro)

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(filtro), undefined)
  })

  it.each([
    ['  arroz   diana ', 'arroz diana'],
    ['   ', ''],
  ])('busca "%s" como "%s"', async (escrito, enviado) => {
    const repositorio = crearRepositorio()

    await crearConsultarInventario({ repositorio })({ ...FILTRO_INICIAL, busqueda: escrito })

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios({ busqueda: enviado }), undefined)
  })

  it('entrega la señal de cancelación al repositorio', async () => {
    const repositorio = crearRepositorio()
    const { signal } = new AbortController()

    await crearConsultarInventario({ repositorio })(FILTRO_INICIAL, signal)

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(), signal)
  })
})
