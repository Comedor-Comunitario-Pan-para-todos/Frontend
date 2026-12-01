import { describe, expect, it, vi } from 'vitest'
import { crearCancelarTurno } from '@/modules/convocatorias/application/cancelarTurno.ts'
import { crearConfirmarTurno } from '@/modules/convocatorias/application/confirmarTurno.ts'
import { MotivoInvalido } from '@/modules/convocatorias/domain/MotivoInvalido.ts'
import { LARGO_MAXIMO_MOTIVO } from '@/modules/convocatorias/domain/motivoDeCancelacion.ts'
import { SinCupo } from '@/modules/convocatorias/domain/SinCupo.ts'
import { repositorioDePrueba } from './repositorioDePrueba.ts'

describe('confirmarTurno', () => {
  it('confirma el turno elegido', async () => {
    const repositorio = repositorioDePrueba()

    await crearConfirmarTurno({ repositorio })('con-sabado')

    expect(repositorio.confirmar).toHaveBeenCalledWith('con-sabado')
  })

  it('deja pasar el aviso de que ya no hay cupo', async () => {
    const sinCupo = new SinCupo()
    const repositorio = repositorioDePrueba({ confirmar: vi.fn().mockRejectedValue(sinCupo) })

    await expect(crearConfirmarTurno({ repositorio })('con-sabado')).rejects.toBe(sinCupo)
  })
})

describe('cancelarTurno', () => {
  it('manda el motivo sin los espacios de los extremos', async () => {
    const repositorio = repositorioDePrueba()

    await crearCancelarTurno({ repositorio })('dis-carlos', '  Me cambiaron el turno.\n')

    expect(repositorio.cancelar).toHaveBeenCalledWith('dis-carlos', 'Me cambiaron el turno.')
  })

  it.each([
    ['   ', 'vacio'],
    ['a'.repeat(LARGO_MAXIMO_MOTIVO + 1), 'muy-largo'],
  ])('sin un motivo válido no llama al servidor', async (motivo, error) => {
    const repositorio = repositorioDePrueba()

    const intento = crearCancelarTurno({ repositorio })('dis-carlos', motivo)

    await expect(intento).rejects.toBeInstanceOf(MotivoInvalido)
    await expect(intento).rejects.toMatchObject({ error })
    expect(repositorio.cancelar).not.toHaveBeenCalled()
  })
})
