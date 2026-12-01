import { describe, expect, it, vi } from 'vitest'
import {
  crearConsultarDescartes,
  DESCARTES_POR_PAGINA,
} from '@/modules/descartes/application/consultarDescartes.ts'
import type { PaginaDeDescartes } from '@/modules/descartes/application/ports/DescartesRepository.ts'
import { FILTRO_INICIAL, type FiltroDescartes } from '@/modules/descartes/domain/filtroDescartes.ts'
import { DESCARTE_POLLO } from '../datosDePrueba.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

const PAGINA: PaginaDeDescartes = {
  descartes: [DESCARTE_POLLO],
  total: 1,
  pagina: 1,
  totalPaginas: 1,
}

function crearRepositorio() {
  return repositorioDePrueba({ consultar: vi.fn().mockResolvedValue(PAGINA) })
}

function criterios(filtro: Partial<FiltroDescartes> = {}) {
  return { ...FILTRO_INICIAL, ...filtro, porPagina: DESCARTES_POR_PAGINA }
}

describe('consultarDescartes', () => {
  it('devuelve la página que entrega el repositorio', async () => {
    await expect(crearConsultarDescartes({ repositorio: crearRepositorio() })()).resolves.toBe(
      PAGINA,
    )
  })

  it('sin filtro trae la primera página de todos los descartes', async () => {
    const repositorio = crearRepositorio()

    await crearConsultarDescartes({ repositorio })()

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(), undefined)
  })

  it('envía el motivo, las fechas y la página elegidos', async () => {
    const repositorio = crearRepositorio()
    const filtro = {
      motivo: 'ROTURA_EMPAQUE',
      desde: '2026-11-01',
      hasta: '2026-11-30',
      pagina: 2,
    } as const

    await crearConsultarDescartes({ repositorio })(filtro)

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(filtro), undefined)
  })

  it('si las fechas vienen al revés, consulta el rango en orden', async () => {
    const repositorio = crearRepositorio()

    await crearConsultarDescartes({ repositorio })({
      ...FILTRO_INICIAL,
      desde: '2026-11-30',
      hasta: '2026-11-01',
    })

    expect(repositorio.consultar).toHaveBeenCalledWith(
      criterios({ desde: '2026-11-01', hasta: '2026-11-30' }),
      undefined,
    )
  })

  it.each([
    ['2026-11-30', null],
    [null, '2026-11-01'],
  ])('con una sola fecha (desde %s, hasta %s) la deja como está', async (desde, hasta) => {
    const repositorio = crearRepositorio()

    await crearConsultarDescartes({ repositorio })({ ...FILTRO_INICIAL, desde, hasta })

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios({ desde, hasta }), undefined)
  })

  it('entrega la señal de cancelación al repositorio', async () => {
    const repositorio = crearRepositorio()
    const { signal } = new AbortController()

    await crearConsultarDescartes({ repositorio })(FILTRO_INICIAL, signal)

    expect(repositorio.consultar).toHaveBeenCalledWith(criterios(), signal)
  })
})
