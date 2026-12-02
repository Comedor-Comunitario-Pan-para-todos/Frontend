import { describe, expect, it, vi } from 'vitest'
import { crearConsultarAvisosPendientes } from '@/modules/avisos/application/consultarAvisosPendientes.ts'
import type { AvisoDeVencimiento } from '@/modules/avisos/domain/AvisoDeVencimiento.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

const LECHE: AvisoDeVencimiento = {
  id: 'aviso-leche',
  idLote: 'lote-leche',
  codigoLote: 'LOT-2026-LECH-0001',
  insumo: 'Leche entera',
  tipo: 'LOTE_BLOQUEADO',
  fechaVencimiento: '2026-11-29',
}

const PAN: AvisoDeVencimiento = {
  id: 'aviso-pan',
  idLote: 'lote-pan',
  codigoLote: 'LOT-2026-PANT-0001',
  insumo: 'Pan tajado',
  tipo: 'PROXIMO_A_VENCER',
  fechaVencimiento: '2026-12-07',
}

describe('consultarAvisosPendientes', () => {
  it('separa los lotes vencidos de los que vencen pronto, contando desde hoy', async () => {
    const repositorio = repositorioDePrueba({
      consultarSinLeer: vi.fn().mockResolvedValue([PAN, LECHE]),
    })

    const pendientes = await crearConsultarAvisosPendientes({
      repositorio,
      hoy: () => '2026-12-01',
    })()

    expect(pendientes.vencidos.map((lote) => lote.insumo)).toEqual(['Leche entera'])
    expect(pendientes.porVencer.map((lote) => lote.insumo)).toEqual(['Pan tajado'])
  })

  it('pasa la señal para poder cancelar la consulta', async () => {
    const consultarSinLeer = vi.fn().mockResolvedValue([])
    const signal = new AbortController().signal

    await crearConsultarAvisosPendientes({
      repositorio: repositorioDePrueba({ consultarSinLeer }),
      hoy: () => '2026-12-01',
    })(signal)

    expect(consultarSinLeer).toHaveBeenCalledWith(signal)
  })
})
