import { describe, expect, it } from 'vitest'
import type { AvisoDeVencimiento } from '@/modules/avisos/domain/AvisoDeVencimiento.ts'
import { separarAvisos, totalDeLotesConAviso } from '@/modules/avisos/domain/avisosPendientes.ts'

const HOY = '2026-12-01'

function aviso(datos: Partial<AvisoDeVencimiento> & Pick<AvisoDeVencimiento, 'id'>) {
  return {
    idLote: `lote-${datos.id}`,
    codigoLote: `LOT-${datos.id}`,
    insumo: 'Arroz',
    tipo: 'PROXIMO_A_VENCER',
    fechaVencimiento: '2026-12-05',
    ...datos,
  } satisfies AvisoDeVencimiento
}

describe('separarAvisos', () => {
  it('sin avisos no hay nada pendiente', () => {
    expect(separarAvisos([], HOY)).toEqual({ vencidos: [], porVencer: [] })
  })

  it('deja en «por vencer» el lote que todavía no vence', () => {
    const { vencidos, porVencer } = separarAvisos([aviso({ id: '1' })], HOY)

    expect(vencidos).toEqual([])
    expect(porVencer).toEqual([
      {
        idLote: 'lote-1',
        codigoLote: 'LOT-1',
        insumo: 'Arroz',
        fechaVencimiento: '2026-12-05',
        bloqueado: false,
        idsDeAvisos: ['1'],
      },
    ])
  })

  it('el lote que vence hoy todavía está por vencer', () => {
    const { porVencer } = separarAvisos([aviso({ id: '1', fechaVencimiento: HOY })], HOY)

    expect(porVencer).toHaveLength(1)
  })

  it('pasa a vencidos el aviso «por vencer» cuya fecha ya pasó, aunque el servidor no lo haya bloqueado', () => {
    const { vencidos, porVencer } = separarAvisos(
      [aviso({ id: '1', fechaVencimiento: '2026-11-30' })],
      HOY,
    )

    expect(porVencer).toEqual([])
    expect(vencidos.map((lote) => lote.idLote)).toEqual(['lote-1'])
  })

  it('el lote bloqueado va a vencidos aunque por la fecha aún no venza', () => {
    const { vencidos } = separarAvisos(
      [aviso({ id: '1', tipo: 'LOTE_BLOQUEADO', fechaVencimiento: HOY })],
      HOY,
    )

    expect(vencidos).toEqual([expect.objectContaining({ idLote: 'lote-1', bloqueado: true })])
  })

  it('muestra una sola vez el lote que tiene los dos avisos y guarda los dos para marcarlos', () => {
    const { vencidos, porVencer } = separarAvisos(
      [
        aviso({ id: 'a', idLote: 'pollo', fechaVencimiento: HOY }),
        aviso({ id: 'b', idLote: 'pollo', tipo: 'LOTE_BLOQUEADO', fechaVencimiento: HOY }),
      ],
      HOY,
    )

    expect(porVencer).toEqual([])
    expect(vencidos).toEqual([
      expect.objectContaining({ idLote: 'pollo', bloqueado: true, idsDeAvisos: ['a', 'b'] }),
    ])
  })

  it('sigue bloqueado aunque el aviso de bloqueo llegue antes que el de «por vencer»', () => {
    const { vencidos } = separarAvisos(
      [
        aviso({ id: 'b', idLote: 'pollo', tipo: 'LOTE_BLOQUEADO', fechaVencimiento: HOY }),
        aviso({ id: 'a', idLote: 'pollo', fechaVencimiento: HOY }),
      ],
      HOY,
    )

    expect(vencidos).toEqual([
      expect.objectContaining({ bloqueado: true, idsDeAvisos: ['b', 'a'] }),
    ])
  })

  it('ordena primero el que vence antes y, si vencen el mismo día, por nombre', () => {
    const { porVencer } = separarAvisos(
      [
        aviso({ id: '1', insumo: 'Tomate', fechaVencimiento: '2026-12-06' }),
        aviso({ id: '2', insumo: 'Pan', fechaVencimiento: '2026-12-03' }),
        aviso({ id: '3', insumo: 'Avena', fechaVencimiento: '2026-12-06' }),
      ],
      HOY,
    )

    expect(porVencer.map((lote) => lote.insumo)).toEqual(['Pan', 'Avena', 'Tomate'])
  })
})

describe('totalDeLotesConAviso', () => {
  it('cuenta lotes, no avisos', () => {
    const pendientes = separarAvisos(
      [
        aviso({ id: 'a', idLote: 'pollo', fechaVencimiento: HOY }),
        aviso({ id: 'b', idLote: 'pollo', tipo: 'LOTE_BLOQUEADO', fechaVencimiento: HOY }),
        aviso({ id: 'c', idLote: 'pan' }),
      ],
      HOY,
    )

    expect(totalDeLotesConAviso(pendientes)).toBe(2)
  })
})
