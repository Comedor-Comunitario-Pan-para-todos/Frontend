import { describe, expect, it } from 'vitest'
import { erroresDeFechas } from '@/modules/inventario/domain/fechasDeLote.ts'

const HOY = '2026-11-29'

describe('erroresDeFechas', () => {
  it('acepta un lote recibido hoy que vence después', () => {
    expect(erroresDeFechas({ fechaRecepcion: HOY, fechaVencimiento: '2027-01-10' }, HOY)).toEqual(
      {},
    )
  })

  it('acepta un lote ya vencido si se recibió antes de vencer', () => {
    expect(
      erroresDeFechas({ fechaRecepcion: '2026-11-01', fechaVencimiento: '2026-11-20' }, HOY),
    ).toEqual({})
  })

  it('pide las dos fechas', () => {
    expect(erroresDeFechas({ fechaRecepcion: '', fechaVencimiento: '' }, HOY)).toEqual({
      fechaRecepcion: 'vacia',
      fechaVencimiento: 'vacia',
    })
  })

  it('rechaza fechas que no existen', () => {
    expect(
      erroresDeFechas({ fechaRecepcion: '2026-02-30', fechaVencimiento: '29/12/2026' }, HOY),
    ).toEqual({ fechaRecepcion: 'invalida', fechaVencimiento: 'invalida' })
  })

  it('no acepta una recepción en el futuro', () => {
    expect(
      erroresDeFechas({ fechaRecepcion: '2026-11-30', fechaVencimiento: '2027-01-10' }, HOY),
    ).toEqual({ fechaRecepcion: 'futura' })
  })

  it.each(['2026-11-20', '2026-11-29'])(
    'el vencimiento %s no es posterior a una recepción del 2026-11-29',
    (vencimiento) => {
      expect(erroresDeFechas({ fechaRecepcion: HOY, fechaVencimiento: vencimiento }, HOY)).toEqual({
        fechaVencimiento: 'no-posterior-a-recepcion',
      })
    },
  )

  it('sin una recepción válida no compara el vencimiento con ella', () => {
    expect(
      erroresDeFechas({ fechaRecepcion: '2026-02-30', fechaVencimiento: '2026-02-15' }, HOY),
    ).toEqual({ fechaRecepcion: 'invalida' })
  })
})
